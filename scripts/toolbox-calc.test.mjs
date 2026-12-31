#!/usr/bin/env node
/**
 * Toolbox calculation and failed-API checks.
 *   node scripts/toolbox-calc.test.mjs --site _site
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
function assert(name, cond, detail) {
  if (cond) {
    passed += 1;
    console.log("ok  " + name);
  } else {
    failed += 1;
    console.log("FAIL  " + name + (detail ? " — " + detail : ""));
  }
}

const units = [
  "scripts/whats-due-logic.test.mjs",
  "scripts/nhtsa-request.test.mjs",
];
for (const file of units) {
  const run = spawnSync(process.execPath, [path.join(ROOT, file)], { encoding: "utf8" });
  process.stdout.write(run.stdout || "");
  assert(file + " exits 0", run.status === 0, "exit " + run.status);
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
      const ext = path.extname(file);
      const type = ext === ".html" ? "text/html" : ext === ".js" ? "text/javascript" : ext === ".css" ? "text/css" : "application/octet-stream";
      res.writeHead(200, { "content-type": type });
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
const context = await browser.newContext();
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (/googletagmanager\.com|google-analytics\.com|clarity\.ms/i.test(url)) return route.abort();
  if (/recallsByVehicle|DecodeVin/i.test(url)) return route.fulfill({ status: 503, body: "unavailable" });
  return route.continue();
});

try {
  const oil = await context.newPage();
  await oil.goto(`${origin}/oil-change-colorado-springs.html?no_analytics=1`, { waitUntil: "domcontentloaded" });
  const hiddenBefore = await oil.locator("[data-oil-result]").isHidden();
  assert("oil calculator hides the result before a valid answer", hiddenBefore);
  await oil.fill("[data-oil-last]", "42000");
  await oil.fill("[data-oil-now]", "45500");
  await oil.waitForFunction(() => /1,500|1500/.test((document.querySelector("[data-oil-status]") || {}).textContent || ""));
  const status = (await oil.locator("[data-oil-status]").textContent()) || "";
  const next = (await oil.locator("[data-oil-next]").textContent()) || "";
  assert("oil calculator shows miles remaining", /1,500|1500/.test(status), status);
  assert("oil calculator shows next due mileage", /47,000|47000/.test(next), next);
  await oil.fill("[data-oil-now]", "41000");
  await oil.waitForFunction(() => /above the current mileage/i.test((document.querySelector("[data-oil-error]") || {}).textContent || ""));
  const bad = (await oil.locator("[data-oil-error]").textContent()) || "";
  const hiddenAfterBad = await oil.locator("[data-oil-result]").isHidden();
  assert("oil calculator rejects current miles below last change", /above the current mileage/i.test(bad) && hiddenAfterBad, bad);
  await oil.close();

  const psi = await context.newPage();
  await psi.goto(`${origin}/checking-tire-pressure.html?no_analytics=1`, { waitUntil: "domcontentloaded" });
  await psi.fill("[data-psi-target]", "32");
  await psi.fill("[data-psi-gauge]", "32");
  await psi.fill("[data-psi-temp]", "20");
  await psi.waitForFunction(() => {
    const status = document.querySelector("[data-psi-status]");
    return status && /Good/.test(status.textContent || "");
  });
  const psiStatus = (await psi.locator("[data-psi-status]").textContent()) || "";
  const psiNote = (await psi.locator("[data-psi-note]").textContent()) || "";
  assert("cold reading equal to door-jamb PSI stays Good", /Good/.test(psiStatus), psiStatus);
  assert("temperature stays an explanatory note", /door-jamb PSI is the cold target/i.test(psiNote), psiNote);
  await psi.close();

  const recall = await context.newPage();
  await recall.goto(`${origin}/recall-checker.html?no_analytics=1`, { waitUntil: "domcontentloaded" });
  await recall.fill("#rc-vin", "1HGCM82633A004352");
  await recall.click("#rc-vin-form button[type=submit]");
  await recall.waitForFunction(() => {
    const text = (document.querySelector("#rc-status") || {}).textContent || "";
    const retry = document.querySelector("#rc-retry");
    return /unavailable|try again|temporar/i.test(text) || (retry && !retry.hidden);
  }, { timeout: 8000 });
  const recallText = (await recall.locator("#rc-status").textContent()) || "";
  const retryHidden = await recall.locator("#rc-retry").isHidden();
  assert("failed recall API shows a recoverable error", /unavailable|try again|temporar/i.test(recallText) || !retryHidden, recallText);
  await recall.close();
} finally {
  await browser.close();
  server.close();
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
