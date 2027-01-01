#!/usr/bin/env node
/* Fleet pilot checkbox: normal load stays unchecked; the pilot button checks it and brings the form into view. */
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
    console.log("ok  " + name);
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
        res.end("not found");
        return;
      }
      res.writeHead(200, { "content-type": contentType(file) });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function visiblePilot(page) {
  return page.evaluate(() => {
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]'));
    const box = boxes.find((el) => el.getClientRects().length > 0) || null;
    const form = document.getElementById("request-fleet-account") || document.getElementById("fleet-request");
    const formBox = form ? form.getBoundingClientRect() : null;
    return {
      count: boxes.length,
      checked: !!(box && box.checked),
      label: box && box.closest("label") ? box.closest("label").textContent.replace(/\s+/g, " ").trim() : "",
      name: box ? box.name : "",
      value: box ? box.value : "",
      formTop: formBox ? formBox.top : null,
      formBottom: formBox ? formBox.bottom : null,
      view: window.innerHeight
    };
  });
}

async function landing(page) {
  return page.evaluate(() => {
    const heading = document.getElementById("fleet-request");
    const nav = document.querySelector(".nav");
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]'));
    const box = boxes.find((el) => el.getClientRects().length > 0) || null;
    const below = heading && nav ? heading.getBoundingClientRect().top - nav.getBoundingClientRect().bottom : null;
    return { checked: !!(box && box.checked), below };
  });
}

async function waitForLanding(page) {
  await page.waitForFunction(() => {
    const heading = document.getElementById("fleet-request");
    const nav = document.querySelector(".nav");
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]'));
    const box = boxes.find((el) => el.getClientRects().length > 0);
    if (!heading || !nav || !box || !box.checked) return false;
    const below = heading.getBoundingClientRect().top - nav.getBoundingClientRect().bottom;
    return below >= 0 && below <= 150;
  }, null, { timeout: 8000 });
}

const playwright = await import("playwright");
const server = await startServer();
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

async function blockAnalytics(context) {
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) {
      return route.abort();
    }
    return route.continue();
  });
}

const browser = await playwright.chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
await blockAnalytics(context);

try {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err.message || err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto(origin + "/fleet-auto-repair-colorado-springs.html?no_analytics=1", { waitUntil: "load" });
  const normal = await visiblePilot(page);
  assert("normal load leaves the pilot box unchecked", normal.count >= 1 && normal.checked === false, JSON.stringify(normal));
  assert("pilot checkbox has the requested label, name, and value", normal.label === "I'm interested in the 30-day fleet pilot" && normal.name === "fleet_pilot" && normal.value === "yes", JSON.stringify(normal));

  await page.locator("a[data-fleet-pilot]").click();
  await page.waitForFunction(() => {
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]'));
    const box = boxes.find((el) => el.getClientRects().length > 0);
    const form = document.getElementById("request-fleet-account");
    if (!box || !box.checked || !form) return false;
    const rect = form.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }, null, { timeout: 5000 });
  const afterClick = await visiblePilot(page);
  const formInView = afterClick.formTop < afterClick.view && afterClick.formBottom > 0;
  assert("pilot button checks the box and brings the form into view", afterClick.checked === true && formInView, JSON.stringify(afterClick));

  const plainPage = await context.newPage();
  await plainPage.goto(origin + "/fleet-auto-repair-colorado-springs.html?no_analytics=1#fleet-request", { waitUntil: "load" });
  const plainHash = await visiblePilot(plainPage);
  assert("plain fleet-request hash leaves the pilot box unchecked", plainHash.checked === false, JSON.stringify(plainHash));
  await plainPage.close();

  const deepPage = await context.newPage();
  await deepPage.goto(origin + "/fleet-auto-repair-colorado-springs.html?no_analytics=1#pilot", { waitUntil: "load" });
  await deepPage.waitForFunction(() => {
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]'));
    const box = boxes.find((el) => el.getClientRects().length > 0);
    return !!(box && box.checked);
  }, null, { timeout: 5000 });
  const deep = await visiblePilot(deepPage);
  assert("pilot deep link pre-checks the box", deep.checked === true, JSON.stringify(deep));
  await deepPage.close();

  await page.goto(origin + "/fleet-auto-repair-colorado-springs.html?no_analytics=1#fleet-request?pilot=1", { waitUntil: "load" });
  await page.waitForFunction(() => {
    const form = document.getElementById("fleet-sheet");
    return !!(form && form.elements.fleet_pilot && form.elements.fleet_pilot.checked);
  }, null, { timeout: 5000 });
  const sheet = await page.evaluate(() => {
    const form = document.getElementById("fleet-sheet");
    if (!form) return "";
    const lines = [];
    const pilot = form.elements.fleet_pilot;
    lines.push(pilot && pilot.checked ? "yes" : "no");
    return lines.join("");
  });
  assert("fallback sheet checkbox stays checked for the pilot handoff", sheet === "yes", sheet);

  assert("fleet pilot page has no console or page errors", errors.length === 0, errors.join(" | "));
} finally {
  await browser.close();
}

const deepLinks = [
  ["#fleet-request?pilot=1", "/fleet-auto-repair-colorado-springs.html?no_analytics=1#fleet-request?pilot=1"],
  ["#pilot", "/fleet-auto-repair-colorado-springs.html?no_analytics=1#pilot"],
  ["?pilot=1", "/fleet-auto-repair-colorado-springs.html?no_analytics=1&pilot=1"]
];

for (const engineName of ["chromium", "webkit"]) {
  const engine = playwright[engineName];
  const deepBrowser = await engine.launch({ headless: true });
  try {
    for (const width of [390, 1440]) {
      for (const [label, pathName] of deepLinks) {
        const fresh = await deepBrowser.newContext({ viewport: { width, height: width >= 900 ? 900 : 844 } });
        await blockAnalytics(fresh);
        const deepPage = await fresh.newPage();
        await deepPage.goto(origin + pathName, { waitUntil: "load" });
        let info = { checked: false, below: null };
        try {
          await waitForLanding(deepPage);
          info = await landing(deepPage);
        } catch (err) {
          info = await landing(deepPage);
          info.error = String(err.message || err);
        }
        assert(
          `${engineName} ${width} ${label} checks the box and lands the form heading below the header`,
          info.checked === true && info.below >= 0 && info.below <= 150,
          JSON.stringify(info)
        );
        await fresh.close();
      }
    }
  } finally {
    await deepBrowser.close();
  }
}

server.close();

console.log(`Fleet pilot checks: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
