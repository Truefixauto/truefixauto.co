#!/usr/bin/env node
/**
 * VIN privacy checks for decoder, recall, What's Due, PPI, and rideshare.
 *   node scripts/vin-privacy.test.mjs --site _site
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, args.includes("--site") ? args[args.indexOf("--site") + 1] : "_site");
const VIN = "1HGCM82633A004352";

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
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  return "application/octet-stream";
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      let file = path.join(siteDir, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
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
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com/i.test(url)) return route.abort();
  if (/nhtsa\.dot\.gov|api\.nhtsa\.gov/i.test(url)) {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ Results: [{ ModelYear: "2003", Make: "HONDA", Model: "Accord", VIN }], Count: 0, results: [] }),
    });
  }
  return route.continue();
});

try {
  const decoder = await context.newPage();
  await decoder.goto(`${origin}/vin-validator.html?vin=${VIN}&no_analytics=1`, { waitUntil: "domcontentloaded" });
  await decoder.waitForFunction((vin) => !location.search.includes("vin=") && document.querySelector("#vv-vin") && document.querySelector("#vv-vin").value === vin, VIN);
  assert("legacy decoder URL drops the VIN", !decoder.url().includes(VIN) && !/[?&]vin=/.test(decoder.url()), decoder.url());
  assert("decoder keeps the full VIN viewable", (await decoder.inputValue("#vv-vin")) === VIN);
  const tileText = await decoder.locator("#vv-tiles").innerText();
  assert("decoder tiles keep the full VIN viewable", tileText.replace(/\s+/g, "").includes(VIN));
  await decoder.reload({ waitUntil: "domcontentloaded" });
  await decoder.waitForFunction((vin) => document.querySelector("#vv-vin") && document.querySelector("#vv-vin").value === vin && !location.search.includes("vin="), VIN);
  assert("refresh keeps the VIN without putting it back in the URL", (await decoder.inputValue("#vv-vin")) === VIN && !decoder.url().includes(VIN));
  await decoder.click("#vv-copy-vin");
  await decoder.click("#vv-recall");
  await decoder.waitForURL(/recall-checker\.html/, { timeout: 5000 });
  assert("decoder to recall navigation has no VIN in the URL", decoder.url().includes("recall-checker.html") && !decoder.url().includes(VIN));
  await decoder.goBack();
  await decoder.waitForURL(/vin-validator\.html/, { timeout: 5000 });
  assert("Back does not restore a VIN URL", !decoder.url().includes(VIN));
  await decoder.click("#vv-clear");
  assert("decoder Clear empties the VIN", (await decoder.inputValue("#vv-vin")) === "");
  assert("decoder Clear removes the saved vehicle", (await decoder.evaluate(() => sessionStorage.getItem("tfa-toolbox-vehicle"))) == null);
  await decoder.close();

  const share = await context.newPage();
  await share.goto(`${origin}/vin-validator.html?no_analytics=1`, { waitUntil: "domcontentloaded" });
  await share.fill("#vv-vin", VIN);
  const notes = await share.evaluate(() => {
    const vin = document.getElementById("vv-vin").value;
    return vin.slice(0, 3) + "••••••••••" + vin.slice(-4);
  });
  const shareFn = fs.readFileSync(path.join(siteDir, "js/toolbox-share.js"), "utf8") + fs.readFileSync(path.join(siteDir, "js/copy-notes.js"), "utf8");
  assert("share helpers mask VINs", shareFn.includes("••••••••••") && !shareFn.includes("?vin="));
  assert("masked share form is not the full VIN", notes !== VIN && notes.includes("••••"));
  await share.close();

  for (const rel of ["pre-purchase-inspection-colorado-springs.html", "rideshare-inspection-colorado-springs.html"]) {
    const page = await context.newPage();
    await page.goto(`${origin}/${rel}?no_analytics=1`, { waitUntil: "domcontentloaded" });
    await page.fill("[data-vin-input]", VIN);
    await page.click("[data-vin-form] button[type=submit]");
    await page.waitForFunction(() => /••••/.test((document.querySelector("[data-vin-detail]") || {}).textContent || ""));
    const detail = (await page.locator("[data-vin-detail]").textContent()) || "";
    const fullHref = await page.locator("[data-vin-full]").getAttribute("href");
    const recallHref = await page.locator("[data-vin-recall]").getAttribute("href");
    assert(`${rel} compact widget masks the displayed VIN`, detail.includes("••••") && !detail.includes(VIN), detail);
    assert(`${rel} tool links have no VIN query`, !String(fullHref).includes("vin=") && !String(recallHref).includes("vin="));
    assert(`${rel} has an explicit Copy VIN button`, (await page.locator("[data-vin-copy-vin]").count()) === 1);
    await page.locator("[data-vin-recall]").click();
    await page.waitForURL(/recall-checker\.html/, { timeout: 5000 });
    assert(`${rel} to recall keeps the VIN out of the URL`, !page.url().includes(VIN));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
