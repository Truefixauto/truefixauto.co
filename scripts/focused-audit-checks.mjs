#!/usr/bin/env node
/**
 * Focused checks for the Dec 26 light audit items.
 * Blocks GA/Clarity hosts G-QNPCPGHSTY and znkiz37swa.
 *
 *   node scripts/focused-audit-checks.mjs --site _site
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");

let passed = 0;
let failed = 0;
function ok(name) {
  passed += 1;
  console.log("ok  " + name);
}
function fail(name, detail) {
  failed += 1;
  console.log("FAIL  " + name + (detail ? " — " + detail : ""));
}
function assert(name, cond, detail) {
  if (cond) ok(name);
  else fail(name, detail);
}

const unit = spawnSync(process.execPath, [path.join(ROOT, "scripts/whats-due-logic.test.mjs")], { encoding: "utf8" });
process.stdout.write(unit.stdout || "");
process.stderr.write(unit.stderr || "");
assert("what's due unit tests", unit.status === 0, "exit " + unit.status);

const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
assert(
  "xml sitemap drops outdated maintenance infographics",
  !/maintenance-schedule-1-1x\.webp|maintenance-schedule-2-1x\.webp/.test(sitemap)
);
assert("xml sitemap still lists tire rotation image", /tire-rotation-1x\.webp/.test(sitemap));

function webpSize(file) {
  const data = fs.readFileSync(file);
  const fourcc = data.subarray(12, 16).toString();
  if (fourcc === "VP8X") {
    return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
  }
  if (fourcc === "VP8 ") {
    return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
  }
  if (fourcc === "VP8L") {
    const bits = data.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [0, 0];
}
const one = webpSize(path.join(ROOT, "img/services/tire-rotation-1x.webp"));
const two = webpSize(path.join(ROOT, "img/services/tire-rotation-2x.webp"));
assert("tire rotation 1x dimensions", one[0] === 1080 && one[1] === 1640, one.join("x"));
assert("tire rotation 2x is no longer 2160x3280", two[0] < 2160 && two[1] < 3280, two.join("x"));
assert("tire rotation 2x stays sharp enough", two[0] >= 1080 && two[1] >= 1640, two.join("x"));

const tireHtml = fs.readFileSync(path.join(siteDir, "tire-rotation-colorado-springs.html"), "utf8");
assert("tire rotation width/height match 1x file", /width="1080"/.test(tireHtml) && /height="1640"/.test(tireHtml));

const coupons = fs.readFileSync(path.join(siteDir, "coupons.html"), "utf8");
const specials = fs.readFileSync(path.join(siteDir, "specials.html"), "utf8");
const indexHtml = fs.readFileSync(path.join(siteDir, "index.html"), "utf8");
assert("built coupons include live promo while unexpired", /TRUEFIX27/.test(coupons) && /id="active-promo"/.test(coupons));
assert("built coupons include promo JSON-LD while unexpired", /tfa-promo-jsonld/.test(coupons) && /TRUEFIX27/.test(coupons));
assert("built homepage includes promo banner while unexpired", /tfa-holiday/.test(indexHtml) && /TRUEFIX27/.test(indexHtml));
assert("promo yaml remains source of truth", /TRUEFIX27/.test(fs.readFileSync(path.join(ROOT, "_data/promo.yml"), "utf8")));
assert("holiday include uses build-time promo_live", /promo_live/.test(fs.readFileSync(path.join(ROOT, "_includes/holiday-bar.html"), "utf8")));
assert("shared JS exposes copy helper", /TFAShare/.test(fs.readFileSync(path.join(ROOT, "js/site-shared.js"), "utf8")));
assert("tekmetric stub no longer auto-dials", !/location\.href='tel:\+17198773191'/.test(fs.readFileSync(path.join(ROOT, "js/site-shared.js"), "utf8")));

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".webp": "image/webp",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".json": "application/json",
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

async function runBrowser() {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    fail("playwright available", "Playwright is not installed");
    return;
  }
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
    return route.continue();
  });

  try {
    const due = await context.newPage();
    await due.goto(origin + "/whats-due.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await due.click("#wd-example");
    await due.waitForSelector("#wd-results:not([hidden])", { timeout: 10000 });
    const rotateKind = await due.locator("#wd-rows .wd-row", { hasText: "Tire rotation" }).locator(".wd-kind").first().textContent();
    assert("tire rotation labeled routine maintenance", /Routine maintenance/i.test(rotateKind || ""), rotateKind);

    await due.locator("#wd-history").evaluate((el) => { el.open = true; });
    await due.locator("#wd-hist-known").scrollIntoViewIfNeeded();
    await due.click("#wd-hist-known");
    await due.fill("#wd-last-oil-mi", "");
    await due.fill("#wd-miles", "60000");
    await due.click("#wd-panel-ymm .wd-go");
    const blankOil = await due.evaluate(() => {
      const row = [...document.querySelectorAll("#wd-rows .wd-row")].find((el) => /Engine oil/.test(el.textContent || ""));
      return row ? row.textContent : "";
    });
    assert("blank oil history is not treated as 0 miles", !/Last recorded at 0 mi/.test(blankOil), blankOil.slice(0, 180));

    await due.fill("#wd-last-oil-mi", "72000");
    await due.click("#wd-panel-ymm .wd-go");
    const over = await due.locator("#wd-status").textContent();
    const histErr = await due.locator("#wd-history-errors").textContent();
    assert(
      "last mileage above current is blocked",
      /cannot be higher than the vehicle's current mileage/i.test((over || "") + " " + (histErr || "")),
      (over || "") + " | " + (histErr || "")
    );

    await due.fill("#wd-last-oil-mi", "54000");
    await due.fill("#wd-last-oil-date", "2027-06-01");
    await due.click("#wd-panel-ymm .wd-go");
    const future = ((await due.locator("#wd-status").textContent()) || "") + " " + ((await due.locator("#wd-history-errors").textContent()) || "");
    assert("future maintenance dates are rejected", /future/i.test(future), future);

    await due.fill("#wd-last-oil-date", "2025-01-01");
    await due.fill("#wd-last-brake-mi", "");
    await due.click("#wd-panel-ymm .wd-go");
    await due.waitForSelector("#wd-results:not([hidden])");
    const oilMath = await due.evaluate(() => {
      const row = [...document.querySelectorAll("#wd-rows .wd-row")].find((el) => /Engine oil/.test(el.textContent || ""));
      return row ? row.querySelector(".wd-math")?.textContent || "" : "";
    });
    assert("due reason mentions time and/or mileage", /Due because of (mileage|time|mileage and time)/.test(oilMath), oilMath);

    await due.locator("#wd-make").scrollIntoViewIfNeeded();
    await due.selectOption("#wd-make", "Toyota");
    const historyCleared = await due.inputValue("#wd-last-oil-mi");
    assert("changing vehicle clears maintenance history", historyCleared === "", historyCleared);
    await due.close();

    const recallPage = await context.newPage();
    await recallPage.route("https://api.nhtsa.gov/products/vehicle/makes**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ results: [{ make: "SUBARU" }] }) })
    );
    await recallPage.route("https://api.nhtsa.gov/products/vehicle/models**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ results: [{ model: "OUTBACK" }] }) })
    );
    await recallPage.route("https://api.nhtsa.gov/recalls/recallsByVehicle**", (route) => {
      return route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"unavailable"}' });
    });
    await recallPage.goto(origin + "/recall-checker.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await recallPage.click("#rc-toggle-ymm");
    await recallPage.selectOption("#rc-year", "2018");
    await recallPage.waitForSelector("#rc-make:not([disabled])", { timeout: 5000 });
    await recallPage.selectOption("#rc-make", "SUBARU");
    await recallPage.waitForSelector("#rc-model:not([disabled])", { timeout: 5000 });
    await recallPage.selectOption("#rc-model", "OUTBACK");
    await recallPage.click("#rc-ymm-form .rc-go");
    await recallPage.waitForSelector("#rc-retry:not([hidden])", { timeout: 8000 });
    const recallStatus = (await recallPage.locator("#rc-status").textContent()) || "";
    const retryVisible = await recallPage.locator("#rc-retry").isVisible();
    assert("NHTSA 503 is not treated as 0 recalls", /temporarily unavailable|not a zero-recall/i.test(recallStatus), recallStatus);
    assert("recall retry is offered after API failure", retryVisible);
    const nhtsaLink = await recallPage.locator('a[href="https://www.nhtsa.gov/recalls"]').count();
    assert("official NHTSA VIN link stays visible", nhtsaLink > 0);
    await recallPage.close();

    const dueRecall = await context.newPage();
    await dueRecall.route("https://api.nhtsa.gov/recalls/recallsByVehicle**", (route) =>
      route.fulfill({ status: 429, contentType: "application/json", body: '{"message":"rate limited"}' })
    );
    await dueRecall.goto(origin + "/whats-due.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await dueRecall.click("#wd-example");
    await dueRecall.waitForSelector("#wd-recall-retry:not([hidden])", { timeout: 8000 });
    const dueRecallText = (await dueRecall.locator("#wd-recall-pill").textContent()) || "";
    assert("What's Due 429 is not treated as 0 recalls", /temporarily unavailable|not a zero-recall/i.test(dueRecallText), dueRecallText);
    await dueRecall.close();

    const copyPage = await context.newPage();
    await copyPage.addInitScript(() => {
      window.__copied = [];
      navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
      document.execCommand = () => false;
    });
    await copyPage.goto(origin + "/index.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    const codeBtn = copyPage.locator(".nye-code");
    if (await codeBtn.count()) {
      await codeBtn.click();
      await copyPage.waitForTimeout(200);
      const label = await codeBtn.textContent();
      const fallback = await copyPage.locator("#tfa-copy-fallback").count();
      assert("promo copy failure does not show false COPIED", !/COPIED/i.test(label || ""), label);
      assert("promo copy failure shows manual fallback", fallback > 0);
    } else {
      fail("promo copy button present", "holiday bar missing");
    }
    await copyPage.close();

    const sharePage = await context.newPage();
    await sharePage.addInitScript(() => {
      navigator.share = () => Promise.reject(Object.assign(new Error("cancel"), { name: "AbortError" }));
    });
    await sharePage.goto(origin + "/whats-due.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    const shareBtn = sharePage.locator("[data-tfa-share='tool']");
    if (await shareBtn.count()) {
      await shareBtn.click();
      await sharePage.waitForTimeout(200);
      const copied = await sharePage.locator(".is-copied").count();
      const fallback = await sharePage.locator("#tfa-copy-fallback").count();
      assert("canceled native share shows no false success", copied === 0);
      assert("canceled native share shows no error fallback", fallback === 0);
    } else {
      ok("share button optional on this viewport");
    }
    await sharePage.close();

    const bookPage = await context.newPage();
    await bookPage.route("https://booking.tekmetric.com/**", (route) => route.abort());
    await bookPage.goto(origin + "/contact.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    const bookBtn = bookPage.locator("button.btn-book").first();
    await bookBtn.click();
    await bookPage.waitForSelector("#tfa-book-loading:not([hidden]), #tfa-book-fail:not([hidden])", { timeout: 8000 });
    const loadingOrFail = (await bookPage.locator("#tfa-book-loading:not([hidden])").count()) + (await bookPage.locator("#tfa-book-fail:not([hidden])").count());
    assert("booking shows loading or fallback UI", loadingOrFail > 0);
    await bookPage.evaluate(() => {
      if (typeof onShowBooking === "function") onShowBooking("3cb3215a-6490-4fc7-a79a-b58e09e67d48");
    });
    const failCount = await bookPage.locator("#tfa-book-fail").count();
    const loadCount = await bookPage.locator("#tfa-book-loading").count();
    assert("repeated booking clicks do not spawn duplicate dialogs", failCount <= 1 && loadCount <= 1, `fail=${failCount} load=${loadCount}`);
    await bookPage.waitForSelector("#tfa-book-fail:not([hidden])", { timeout: 20000 });
    const failText = await bookPage.locator("#tfa-book-fail").textContent();
    const bookHref = await bookPage.locator("#tfa-book-fail a.btn-book").getAttribute("href");
    assert("booking fallback includes Tekmetric link", /Book on Tekmetric/.test(failText || "") && /booking\.tekmetric\.com/.test(bookHref || ""), (failText || "") + " | " + bookHref);
    assert("booking fallback includes labeled call button", /Call TrueFix: \(719\) 877-3191/.test(failText || ""), failText);
    const telAuto = bookPage.url().startsWith("tel:");
    assert("booking failure does not auto-open the dialer", !telAuto, bookPage.url());
    await bookPage.keyboard.press("Escape");
    const failHidden = await bookPage.locator("#tfa-book-fail").isHidden();
    assert("Escape closes booking fallback", failHidden);
    await bookPage.close();

    const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const promoNoJs = await noJs.newPage();
    await promoNoJs.goto(origin + "/coupons.html", { waitUntil: "domcontentloaded" });
    const noJsHtml = await promoNoJs.content();
    assert("JS-disabled coupons still render from build-time promo check", /active-promo/.test(noJsHtml));
    await promoNoJs.close();
    await noJs.close();
  } finally {
    await browser.close();
    server.close();
  }
}

await runBrowser();
console.log(`Focused checks: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
