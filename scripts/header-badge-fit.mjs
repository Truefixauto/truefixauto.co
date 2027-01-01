#!/usr/bin/env node
/* Hours badge text must stay inside the check-engine strokes.
   Measures each visible line with Range.getBoundingClientRect and fails
   when a glyph box comes within 1.5px of a rendered stroke.
   Blocks GA G-QNPCPGHSTY and Clarity znkiz37swa. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");
const engineFilter = args.includes("--engine") ? args[args.indexOf("--engine") + 1] : "";

let passed = 0;
let failed = 0;
function assert(name, cond, detail) {
  if (cond) passed += 1;
  else {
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
const selected = engineFilter ? engines.filter(([name]) => name === engineFilter) : engines;
if (!selected.length) {
  console.error("No matching browser engine for --engine " + engineFilter);
  process.exit(1);
}

const pages = ["/", "/fleet-auto-repair-colorado-springs.html", "/espanol.html"];
const widths = [320, 344, 360, 361, 375, 390, 412, 430];
const zooms = [1, 1.25, 1.5];
const MIN_CLEAR = 1.5;
const MIN_FONT = 8.5;

async function forceFontScale(page, zoom) {
  await page.evaluate((factor) => {
    const nodes = Array.from(document.querySelectorAll("body *"));
    nodes.forEach((el) => el.style.removeProperty("font-size"));
    if (factor === 1) return;
    const sizes = nodes.map((el) => parseFloat(getComputedStyle(el).fontSize) || 0);
    nodes.forEach((el, index) => {
      if (sizes[index]) el.style.setProperty("font-size", sizes[index] * factor + "px", "important");
    });
    if (window.TFAFitHours) window.TFAFitHours();
  }, zoom);
}

async function applyTextScale(page, engineName, zoom) {
  const percent = Math.round(zoom * 100) + "%";
  await page.evaluate((value) => {
    const root = document.documentElement;
    root.style.fontSize = value === "100%" ? "" : value;
    root.style.webkitTextSizeAdjust = value === "100%" ? "" : value;
    root.style.textSizeAdjust = value === "100%" ? "" : value;
  }, percent);
  if (engineName === "chromium") {
    const session = await page.context().newCDPSession(page);
    const size = zoom === 1 ? 16 : zoom === 1.25 ? 20 : 24;
    await session.send("Page.setFontSizes", { fontSizes: { standard: size, fixed: size } });
    await session.detach();
  }
}

async function measureBadge(page) {
  return page.evaluate(async ({ minClear }) => {
    const badge = document.querySelector(".nav .sat-cel");
    const svg = badge && badge.querySelector("svg");
    if (!badge || !svg) return { missing: true };
    const br = badge.getBoundingClientRect();
    const scale = 4;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(br.width * scale));
    canvas.height = Math.max(1, Math.ceil(br.height * scale));
    const ctx = canvas.getContext("2d");
    const clone = svg.cloneNode(true);
    clone.removeAttribute("style");
    clone.setAttribute("width", String(br.width));
    clone.setAttribute("height", String(br.height));
    const xml = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const stroke = [];
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const i = (y * canvas.width + x) * 4;
        if (pixels[i + 3] > 140 && pixels[i] > 210 && pixels[i + 1] > 150 && pixels[i + 2] < 50) {
          stroke.push([x / scale, y / scale]);
        }
      }
    }
    const lines = Array.from(badge.querySelectorAll(".sat-cel-txt span"))
      .filter((el) => getComputedStyle(el).display !== "none" && (el.textContent || "").trim())
      .map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const glyph = range.getBoundingClientRect();
        const rect = {
          left: glyph.left - br.left,
          top: glyph.top - br.top,
          right: glyph.right - br.left,
          bottom: glyph.bottom - br.top
        };
        let clear = Infinity;
        for (const [sx, sy] of stroke) {
          const dx = sx < rect.left ? rect.left - sx : sx > rect.right ? sx - rect.right : 0;
          const dy = sy < rect.top ? rect.top - sy : sy > rect.bottom ? sy - rect.bottom : 0;
          const dist = Math.hypot(dx, dy);
          if (dist < clear) clear = dist;
        }
        let clippedBy = "";
        let ancestor = el.parentElement;
        while (ancestor) {
          const style = getComputedStyle(ancestor);
          const clips = /(hidden|clip|scroll|auto)/.test(style.overflow + style.overflowX + style.overflowY);
          if (clips) {
            const ar = ancestor.getBoundingClientRect();
            if (glyph.left < ar.left - 0.5 || glyph.right > ar.right + 0.5 || glyph.top < ar.top - 0.5 || glyph.bottom > ar.bottom + 0.5) {
              clippedBy = ancestor.className || ancestor.tagName;
              break;
            }
          }
          ancestor = ancestor.parentElement;
        }
        return {
          text: (el.textContent || "").trim(),
          font: parseFloat(getComputedStyle(el).fontSize) || 0,
          clear: Number.isFinite(clear) ? clear : 0,
          clippedBy,
          width: rect.right - rect.left,
          height: rect.bottom - rect.top
        };
      });
    const clipped = lines.some((line) => line.clippedBy);
    const visibleText = lines.map((line) => line.text).join(" ");
    const hoursOk = /9-5/.test(visibleText) && !/^Open$|^Abierto$/i.test(visibleText.trim());
    const book = document.querySelector(".nav-actions .btn");
    const bookBox = book ? book.getBoundingClientRect() : null;
    return {
      missing: false,
      strokeCount: stroke.length,
      lines,
      fontOk: lines.every((line) => line.font + 0.01 >= 8.5),
      clearOk: lines.length > 0 && lines.every((line) => line.clear + 0.01 >= minClear),
      clipOk: !clipped,
      hoursOk,
      headerOk: !bookBox || (bookBox.right <= window.innerWidth + 1 && bookBox.left >= -1),
      worst: lines.reduce((min, line) => Math.min(min, line.clear), Infinity)
    };
  }, { minClear: MIN_CLEAR });
}

for (const [engineName, engine] of selected) {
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
  try {
    for (const pagePath of pages) {
      const page = await context.newPage();
      await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "load" });
      await page.evaluate(() => (document.fonts && document.fonts.ready) || Promise.resolve());
      for (const zoom of zooms) {
        await applyTextScale(page, engineName, zoom);
        const bad = [];
        for (const width of widths) {
          await page.setViewportSize({ width, height: 844 });
          await page.evaluate(() => {
            if (window.TFAFitNav) window.TFAFitNav();
            if (window.TFAFitHours) window.TFAFitHours();
          });
          const info = await measureBadge(page);
          const ok = !info.missing && info.strokeCount > 40 && info.fontOk && info.clearOk && info.clipOk && info.hoursOk && info.headerOk;
          if (!ok) {
            bad.push(width + ":" + JSON.stringify({
              worst: info.worst,
              lines: info.lines,
              headerOk: info.headerOk,
              strokes: info.strokeCount
            }));
          }
        }
        assert(
          `${engineName} ${pagePath} ${Math.round(zoom * 100)}% text keeps hours glyphs ${MIN_CLEAR}px inside the outline`,
          bad.length === 0,
          bad.slice(0, 3).join(" | ")
        );
      }
      await page.close();
    }
    for (const pagePath of ["/", "/fleet-auto-repair-colorado-springs.html"]) {
      for (const zoom of [1.25, 1.5]) {
        const page = await context.newPage();
        await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "load" });
        await page.evaluate(() => (document.fonts && document.fonts.ready) || Promise.resolve());
        await forceFontScale(page, zoom);
        const bad = [];
        for (const width of widths) {
          await page.setViewportSize({ width, height: 844 });
          await forceFontScale(page, zoom);
          const info = await measureBadge(page);
          const ok = !info.missing && info.strokeCount > 40 && info.clearOk && info.clipOk && info.hoursOk;
          if (!ok) bad.push(width + ":" + JSON.stringify({ worst: info.worst, lines: info.lines, fit: await page.evaluate(() => document.querySelector(".nav .sat-cel").getAttribute("data-hours-fit")) }));
        }
        assert(
          `${engineName} ${pagePath} forced ${Math.round(zoom * 100)}% fonts keep hours glyphs inside the outline`,
          bad.length === 0,
          bad.slice(0, 3).join(" | ")
        );
        await page.close();
      }
    }
  } finally {
    await context.close();
    await browser.close();
  }

  if (engineName === "chromium") {
    for (const minimum of [12, 14, 16]) {
      const minBrowser = await engine.launch({
        headless: true,
        args: [`--blink-settings=minimumFontSize=${minimum},minimumLogicalFontSize=${minimum}`]
      });
      const minContext = await minBrowser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const page = await minContext.newPage();
      await page.goto(origin + "/?no_analytics=1", { waitUntil: "load" });
      const session = await minContext.newCDPSession(page);
      await session.send("Page.setFontSizes", { fontSizes: { standard: minimum, fixed: minimum } });
      const bad = [];
      for (const width of widths) {
        await page.setViewportSize({ width, height: 844 });
        await page.evaluate(() => { if (window.TFAFitHours) window.TFAFitHours(); });
        const info = await measureBadge(page);
        if (!(!info.missing && info.strokeCount > 40 && info.clearOk && info.clipOk && info.hoursOk)) {
          bad.push(width + ":" + JSON.stringify({ worst: info.worst, lines: info.lines }));
        }
      }
      assert(
        `chromium minimum font ${minimum}px keeps hours glyphs inside the outline`,
        bad.length === 0,
        bad.slice(0, 3).join(" | ")
      );
      await minContext.close();
      await minBrowser.close();
    }
  }
}

server.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
