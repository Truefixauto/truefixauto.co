#!/usr/bin/env node
/**
 * Lab-only performance and interaction checks.
 * These are not field Core Web Vitals.
 *
 *   node scripts/perf-lab.mjs --site _site
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { chromium, webkit, devices } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");
const PAGES = [
  "index.html",
  "toolbox.html",
  "warning-lights.html",
  "whats-due.html",
  "recall-checker.html",
  "pricing.html",
  "maintenance-colorado-springs.html",
  "brake-repair-colorado-springs.html",
  "oil-change-colorado-springs.html",
  "services.html",
  "contact.html",
  "vehicles/toyota-colorado-springs.html",
  "auto-repair-monument-co.html",
  "mobile-service-colorado-springs.html",
];

function contentType(file) {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".webp")) return "image/webp";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  if (file.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      let file = path.join(siteDir, decodeURIComponent(url.pathname));
      if (url.pathname === "/") file = path.join(siteDir, "index.html");
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, { "content-type": contentType(file) });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function measure(browserType, label, device, port) {
  const browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({
    ...device,
    reducedMotion: "reduce",
  });
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com/i.test(url)) return route.abort();
    return route.continue();
  });
  const rows = [];
  for (const rel of PAGES) {
    const page = await context.newPage();
    const url = `http://127.0.0.1:${port}/${rel === "index.html" ? "" : rel}?no_analytics=1`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    const metrics = await page.evaluate(() => new Promise((resolve) => {
      let lcp = 0;
      let cls = 0;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) lcp = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) if (!entry.hadRecentInput) cls += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
      setTimeout(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        resolve({
          lcpMs: Math.round(lcp),
          cls: Number(cls.toFixed(3)),
          domMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        });
      }, 1200);
    }));
    const book = page.locator("button.btn-book, .btn-book").first();
    let bookMs = null;
    if (await book.count()) {
      const start = Date.now();
      await book.click({ timeout: 5000 }).catch(() => {});
      bookMs = Date.now() - start;
      await page.keyboard.press("Escape").catch(() => {});
    }
    const overlap = await page.evaluate(() => {
      const call = document.querySelector(".callbar, .sat-cel, .tfa-drive-launch");
      const bookBtn = document.querySelector("button.btn-book, .btn-book");
      if (!call || !bookBtn) return false;
      const a = call.getBoundingClientRect();
      const b = bookBtn.getBoundingClientRect();
      return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
    });
    rows.push({ page: rel, ...metrics, bookMs, overlap });
    await page.close();
  }
  await browser.close();
  return { label, rows };
}

const server = await startServer();
const { port } = server.address();
const iphone = devices["iPhone 13"];
const android = devices["Pixel 7"];
const results = [];
results.push(await measure(webkit, "lab-webkit-iphone-portrait-reduced-motion", iphone, port));
results.push(await measure(chromium, "lab-chromium-android-portrait-reduced-motion", android, port));
results.push(await measure(chromium, "lab-chromium-android-landscape", { ...android, viewport: { width: 915, height: 412 } }, port));

const out = {
  label: "lab",
  note: "Local Playwright lab measurements against the built site. Not field data. Analytics blocked.",
  measuredAt: new Date().toISOString(),
  results,
};
const dest = path.join(ROOT, "docs", "performance-lab-2026-12-30.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
server.close();
