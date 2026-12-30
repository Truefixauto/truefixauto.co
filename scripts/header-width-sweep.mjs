#!/usr/bin/env node
/* Phone header stays one row from 320px to 1024px.
   Blocks GA G-QNPCPGHSTY and Clarity znkiz37swa. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");

let passed = 0;
let failed = 0;
function assert(name, cond, detail) {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    console.log("FAIL  " + name + (detail ? " — " + detail : ""));
  }
}

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".woff2": "font/woff2"
  }[ext] || "application/octet-stream";
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let file = path.join(siteDir, urlPath === "/" ? "index.html" : urlPath);
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404);
        res.end("missing");
        return;
      }
      res.writeHead(200, { "content-type": contentType(file) });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

const playwright = await import("playwright");
const server = await startServer();
const origin = `http://127.0.0.1:${server.address().port}`;

const engines = [["chromium", playwright.chromium]];
if (playwright.webkit) engines.push(["webkit", playwright.webkit]);

const pages = ["/", "/oil-change-colorado-springs.html", "/espanol.html"];
const modes = [
  { name: "default", apply: null },
  {
    name: "fallback-font",
    apply: () => {
      const style = document.createElement("style");
      style.textContent = "*, *::before, *::after { font-family: Arial, sans-serif !important; }";
      document.head.appendChild(style);
      if (window.TFAFitNav) window.TFAFitNav();
    }
  },
  {
    name: "larger-text",
    apply: () => {
      document.querySelectorAll(".nav-actions .nav-call, .nav-actions .btn").forEach((el) => {
        const size = parseFloat(getComputedStyle(el).fontSize) || 12;
        el.style.fontSize = (size * 1.2) + "px";
      });
      if (window.TFAFitNav) window.TFAFitNav();
    }
  }
];

function widths() {
  const list = [];
  for (let w = 320; w <= 1024; w += 8) list.push(w);
  if (list[list.length - 1] !== 1024) list.push(1024);
  return list;
}

try {
  for (const [engineName, engine] of engines) {
    let browser;
    try {
      browser = await engine.launch({ headless: true });
    } catch (err) {
      if (engineName === "webkit") {
        console.log("skip  webkit is not installed");
        continue;
      }
      throw err;
    }
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    await context.route("**/*", (route) => {
      const url = route.request().url();
      if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) {
        return route.abort();
      }
      return route.continue();
    });
    const page = await context.newPage();
    for (const pagePath of pages) {
      await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "domcontentloaded" });
      for (const mode of modes) {
        if (mode.apply) await page.evaluate(mode.apply);
        const bad = [];
        for (const width of widths()) {
          await page.setViewportSize({ width, height: width >= 700 ? 480 : 844 });
          await page.evaluate(() => { if (window.TFAFitNav) window.TFAFitNav(); });
          const info = await page.evaluate(() => {
            const logo = document.querySelector(".nav-logo");
            const badge = document.querySelector(".nav .vet-badge");
            const hours = document.querySelector(".nav .sat-cel");
            const call = document.querySelector(".nav-actions .nav-call");
            const book = document.querySelector(".nav-actions .btn");
            const actions = document.querySelector(".nav-actions");
            const menu = document.querySelector(".nav-links");
            if (!logo || !badge || !hours || !call || !book || !actions || !menu) return { missing: true };
            const lr = logo.getBoundingClientRect();
            const ar = actions.getBoundingClientRect();
            const mr = menu.getBoundingClientRect();
            const visible = (el) => {
              const r = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return r.width > 8 && r.height > 8 && style.visibility !== "hidden" && style.display !== "none";
            };
            const phone = window.innerWidth <= 900;
            const cr = call.getBoundingClientRect();
            const br = book.getBoundingClientRect();
            const stacked = phone && ar.top > lr.bottom - 2;
            const centered = Math.abs((ar.left + ar.right) / 2 - window.innerWidth / 2) <= 16;
            const clipped = book.scrollWidth > book.clientWidth + 1 || call.scrollWidth > call.clientWidth + 1 || br.right > window.innerWidth + 1 || br.left < -1 || cr.right > window.innerWidth + 1;
            const overlap = phone && getComputedStyle(call).display !== "none" && cr.right > br.left + 0.5 && Math.abs(cr.top - br.top) < 12;
            let unbalanced = false;
            if (phone && !stacked && window.innerWidth >= 768) {
              const rects = [logo, badge, hours, actions].map((el) => el.getBoundingClientRect());
              const gaps = [rects[1].left - rects[0].right, rects[2].left - rects[1].right, rects[3].left - rects[2].right];
              unbalanced = gaps[0] < 16 && gaps[1] < 16 && gaps[2] > 120;
            }
            return {
              missing: false,
              stacked,
              centered: !stacked || centered,
              clipped,
              overlap,
              unbalanced,
              menuBelow: phone ? mr.top >= Math.min(ar.bottom, lr.bottom) - 2 : true,
              overflow: ar.right > window.innerWidth + 1 || lr.left < -1,
              items: visible(logo) && visible(book) && (!phone || (visible(badge) && visible(hours) && visible(call))),
              call: (call.textContent || "").trim(),
              book: (book.textContent || "").trim()
            };
          });
          if (info.missing || !info.centered || info.clipped || info.overlap || info.unbalanced || info.overflow || !info.items || !info.menuBelow) {
            bad.push(width + ":" + JSON.stringify(info));
            if (bad.length > 4) break;
          }
        }
        assert(
          `${engineName} ${pagePath} ${mode.name} keeps header text readable from 320 to 1024`,
          bad.length === 0,
          bad.join(" | ")
        );
        if (mode.apply) {
          await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "domcontentloaded" });
          await page.evaluate(() => { if (window.TFAFitNav) window.TFAFitNav(); });
        }
      }
    }
    await browser.close();
  }
} finally {
  server.close();
}

console.log(`Header width sweep: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
