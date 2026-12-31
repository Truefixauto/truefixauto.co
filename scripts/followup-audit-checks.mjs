#!/usr/bin/env node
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

const playwright = await import("playwright");
const server = await startServer();
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;
const browser = await playwright.chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) {
    return route.abort();
  }
  if (/booking\.tekmetric\.com/i.test(url)) {
    return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Tekmetric booking</title><p>Direct booking page</p>" });
  }
  return route.continue();
});

try {
  const due = await context.newPage();
  await due.goto(origin + "/whats-due.html?no_analytics=1", { waitUntil: "domcontentloaded" });
  await due.click("#wd-example");
  await due.waitForSelector("#wd-results:not([hidden])", { timeout: 10000 });
  await due.locator("#wd-history").evaluate((el) => { el.open = true; });
  await due.click("#wd-hist-known");
  await due.fill("#wd-last-oil-mi", "70000");
  await due.click("#wd-panel-ymm .wd-go");
  const err = ((await due.locator("#wd-status").textContent()) || "") + " " + ((await due.locator("#wd-history-errors").textContent()) || "");
  assert("invalid last oil mileage shows a validation error", /cannot be higher/i.test(err), err);

  await due.click("#wd-drive-severe");
  await due.waitForFunction(() => document.getElementById("wd-drive-severe")?.getAttribute("aria-pressed") === "true");
  const oilAfterSevere = await due.evaluate(() => {
    const row = [...document.querySelectorAll("#wd-rows .wd-row")].find((el) => /Engine oil/.test(el.textContent || ""));
    return row ? row.textContent : "";
  });
  assert("severe-service recalc does not use rejected 70,000 history", !/76,000|76000|Last recorded at 70,000/.test(oilAfterSevere), oilAfterSevere.slice(0, 220));

  await due.fill("#wd-last-oil-mi", "54000");
  await due.waitForFunction(() => !((document.getElementById("wd-history-errors") || {}).textContent || "").trim());
  const cleared = ((await due.locator("#wd-history-errors").textContent()) || "").trim();
  assert("validation error clears once the mileage is corrected", cleared === "", cleared);

  await due.fill("#wd-last-oil-mi", "54000");
  await due.click("#wd-panel-ymm .wd-go");
  await due.click("#wd-tab-vin");
  const vinHistory = await due.inputValue("#wd-last-oil-mi");
  assert("switching to VIN lookup clears unrelated history", vinHistory === "", vinHistory);
  await due.close();

  async function checkDueTimeout() {
    const timeoutDue = await context.newPage();
    await timeoutDue.route("https://api.nhtsa.gov/recalls/recallsByVehicle**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 16000));
      return route.abort();
    });
    await timeoutDue.goto(origin + "/whats-due.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await timeoutDue.click("#wd-example");
    await timeoutDue.waitForSelector("#wd-recall-retry:not([hidden])", { timeout: 20000 });
    const dueTimeoutText = (await timeoutDue.locator("#wd-recall-pill").textContent()) || "";
    assert("What's Due timeout shows unavailable with retry", /temporarily unavailable/i.test(dueTimeoutText), dueTimeoutText);
    await timeoutDue.close();
  }

  async function checkRecallTimeout() {
    const recall = await context.newPage();
    await recall.route("https://api.nhtsa.gov/products/vehicle/makes**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ results: [{ make: "SUBARU" }] }) })
    );
    await recall.route("https://api.nhtsa.gov/products/vehicle/models**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ results: [{ model: "OUTBACK" }] }) })
    );
    await recall.route("https://api.nhtsa.gov/recalls/recallsByVehicle**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 16000));
      return route.abort();
    });
    await recall.goto(origin + "/recall-checker.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await recall.click("#rc-toggle-ymm");
    await recall.selectOption("#rc-year", "2018");
    await recall.waitForSelector("#rc-make:not([disabled])", { timeout: 5000 });
    await recall.selectOption("#rc-make", "SUBARU");
    await recall.waitForSelector("#rc-model:not([disabled])", { timeout: 5000 });
    await recall.selectOption("#rc-model", "OUTBACK");
    await recall.click("#rc-ymm-form .rc-go");
    await recall.waitForSelector("#rc-retry:not([hidden])", { timeout: 20000 });
    const recallTimeout = (await recall.locator("#rc-status").textContent()) || "";
    assert("Recall Checker timeout shows unavailable with retry", /temporarily unavailable/i.test(recallTimeout), recallTimeout);
    assert("Recall Checker timeout does not stick on Checking", !/Checking NHTSA recalls/i.test(recallTimeout), recallTimeout);
    await recall.close();
  }

  await Promise.all([checkDueTimeout(), checkRecallTimeout()]);

  const book = await context.newPage();
  await book.goto(origin + "/contact.html?no_analytics=1", { waitUntil: "domcontentloaded" });
  await book.evaluate(() => {
    window.onShowBooking = undefined;
  });
  const telNav = [];
  book.on("framenavigated", (frame) => {
    if (frame === book.mainFrame() && frame.url().startsWith("tel:")) telNav.push(frame.url());
  });
  await book.evaluate(() => {
    const btn = document.querySelector(".tfa-cel-book") || document.querySelector("button.btn-book");
    if (btn) btn.click();
  });
  await book.waitForSelector("#tfa-book-fail:not([hidden])", { timeout: 3000 });
  const fallbackVisible = await book.locator("#tfa-book-fail:not([hidden])").count();
  assert("missing booking function shows choice fallback", fallbackVisible > 0);
  assert("missing booking function does not auto-navigate to tel:", telNav.length === 0, telNav.join(","));
  const callHref = await book.locator("#tfa-book-fail a.btn-call").getAttribute("href");
  assert("fallback keeps a separate Call TrueFix option", callHref === "tel:+17198773191", callHref || "");
  const tekHref = await book.locator("#tfa-book-fail a.btn-book").getAttribute("href");
  assert("fallback Tekmetric link points at the shop booking page", /booking\.tekmetric\.com\/\?shop=3cb3215a-6490-4fc7-a79a-b58e09e67d48/.test(tekHref || ""), tekHref || "");

  const popupPromise = book.waitForEvent("popup", { timeout: 5000 }).catch(() => null);
  await book.locator("#tfa-book-fail a.btn-book").click();
  const popup = await popupPromise;
  if (popup) await popup.waitForLoadState("domcontentloaded").catch(() => {});
  const popupUrl = popup ? popup.url() : "";
  const fallbackStillOnly = !popup && (await book.locator("#tfa-book-fail:not([hidden])").count()) > 0 && book.url().includes("/contact.html");
  assert("fallback Tekmetric link opens direct booking when the booking function is undefined", /booking\.tekmetric\.com/.test(popupUrl), popupUrl || "no popup");
  assert("fallback Tekmetric link does not reopen the fallback dialog", !fallbackStillOnly, book.url());
  if (popup) await popup.close();
  await book.close();

  async function assertDirectBookingLink(pagePath, selector, label) {
    const page = await context.newPage();
    await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      window.onShowBooking = undefined;
    });
    const link = page.locator(selector).first();
    assert(label + " is present", (await link.count()) > 0);
    const href = (await link.getAttribute("href")) || "";
    assert(label + " points at Tekmetric booking", /booking\.tekmetric\.com/.test(href), href);
    const cardPopupPromise = page.waitForEvent("popup", { timeout: 1500 }).catch(() => null);
    await link.click();
    const cardPopup = await cardPopupPromise;
    if (cardPopup) await cardPopup.waitForLoadState("domcontentloaded").catch(() => {});
    const opened = (cardPopup && cardPopup.url()) || page.url();
    const trapped = !/booking\.tekmetric\.com/.test(opened) && (await page.locator("#tfa-book-fail:not([hidden])").count()) > 0;
    assert(label + " opens Tekmetric when the booking function is undefined", /booking\.tekmetric\.com/.test(opened), opened);
    assert(label + " is not trapped by the booking fallback", !trapped, opened);
    if (cardPopup) await cardPopup.close();
    await page.close();
  }

  async function assertScheduleButtonFallback(pagePath, label) {
    const page = await context.newPage();
    await page.goto(origin + pagePath + "?no_analytics=1", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      window.onShowBooking = undefined;
    });
    await page.locator("button.btn-book").first().click();
    await page.waitForSelector("#tfa-book-fail:not([hidden])", { timeout: 3000 });
    assert(label + " shows the booking fallback when the booking function is undefined", (await page.locator("#tfa-book-fail:not([hidden])").count()) > 0);
    const schedulePopupPromise = page.waitForEvent("popup", { timeout: 5000 }).catch(() => null);
    await page.locator("#tfa-book-fail a.btn-book").click();
    const schedulePopup = await schedulePopupPromise;
    const scheduleUrl = schedulePopup ? schedulePopup.url() : page.url();
    assert(label + " fallback Tekmetric link opens direct booking", /booking\.tekmetric\.com/.test(scheduleUrl), scheduleUrl);
    if (schedulePopup) await schedulePopup.close();
    await page.close();
  }

  await assertDirectBookingLink("/brake-repair-colorado-springs.html", 'a.ex-card[href*="booking.tekmetric.com"]', "brake repair card");
  await assertDirectBookingLink("/", 'a.why-card[href*="booking.tekmetric.com"]', "homepage brake card");
  await assertScheduleButtonFallback("/blog/clicking-when-you-turn-bad-cv-axle.html", "CV axle post");
  await assertScheduleButtonFallback("/blog/battery-or-alternator-how-to-tell-which-one-failed.html", "battery post");

  const shared = fs.readFileSync(path.join(ROOT, "js/site-shared.js"), "utf8");
  assert("footer helper no longer auto-dials", !/location\.href\s*=\s*['"]tel:\+17198773191['"]/.test(shared));
  assert("booking handler excludes the fallback dialog", /closest\('#tfa-book-fail'\)/.test(shared));
} finally {
  await browser.close();
  server.close();
}

console.log(`Follow-up checks: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
