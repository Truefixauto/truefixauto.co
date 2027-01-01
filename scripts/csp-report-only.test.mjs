#!/usr/bin/env node
/**
 * Serve the built site with Content-Security-Policy-Report-Only and confirm
 * first-party pages still load. This does not enforce CSP.
 *
 *   node scripts/csp-report-only.test.mjs --site _site
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");

export const CSP_REPORT_ONLY = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms https://booking.tekmetric.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.clarity.ms https://c.bing.com; font-src 'self'; connect-src 'self' https://api.web3forms.com https://garage-claims.truefixauto.workers.dev https://vpic.nhtsa.dot.gov https://api.nhtsa.gov https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://clarity.ms https://*.clarity.ms https://c.bing.com https://cloudflareinsights.com; frame-src 'self' https://booking.tekmetric.com https://maps.google.com https://www.google.com https://www.youtube-nocookie.com https://player.vimeo.com; media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com;";

const PAGES = [
  "index.html",
  "contact.html",
  "pricing.html",
  "toolbox.html",
  "vin-validator.html",
  "recall-checker.html",
  "whats-due.html",
  "warning-lights.html",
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
        res.writeHead(404, { "Content-Security-Policy-Report-Only": CSP_REPORT_ONLY });
        res.end("not found");
        return;
      }
      res.writeHead(200, {
        "content-type": contentType(file),
        "Content-Security-Policy-Report-Only": CSP_REPORT_ONLY,
      });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

const playwright = await import("playwright");
const server = await startServer();
const { port } = server.address();
const browser = await playwright.chromium.launch({ headless: true });
const context = await browser.newContext();
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com/i.test(url)) return route.abort();
  return route.continue();
});

let failures = 0;
try {
  for (const rel of PAGES) {
    const page = await context.newPage();
    const blocked = [];
    await page.addInitScript(() => {
      window.__csp = [];
      document.addEventListener("securitypolicyviolation", (event) => {
        window.__csp.push(`${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    const response = await page.goto(`http://127.0.0.1:${port}/${rel === "index.html" ? "" : rel}?no_analytics=1`, {
      waitUntil: "load",
      timeout: 30000,
    });
    const header = response.headers()["content-security-policy-report-only"] || "";
    if (header !== CSP_REPORT_ONLY) {
      console.log(`FAIL ${rel}: report-only header missing or changed`);
      failures += 1;
    }
    if (response.headers()["content-security-policy"]) {
      console.log(`FAIL ${rel}: enforcing CSP header is present`);
      failures += 1;
    }
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const reports = await page.evaluate(() => window.__csp || []);
    const serious = reports.filter((row) => !/googletagmanager|google-analytics|clarity\.ms/i.test(row));
    if (serious.length) {
      console.log(`FAIL ${rel}: ${serious.join(" | ")}`);
      failures += 1;
    } else {
      console.log(`OK ${rel}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures) {
  console.log(`Result: ${failures} failures`);
  process.exit(1);
}
console.log("Result: 0 failures");
