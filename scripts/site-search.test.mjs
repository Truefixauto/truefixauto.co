#!/usr/bin/env node
/**
 * Instant search checks: example queries, typos, ranking, and privacy filtering.
 *   node scripts/site-search.test.mjs
 *   node scripts/site-search.test.mjs --site _site
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const engine = require(path.join(ROOT, "js/search-engine.js"));
const args = process.argv.slice(2);
const siteDir = args.includes("--site") ? path.resolve(ROOT, args[args.indexOf("--site") + 1]) : "";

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

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "_site" || entry.name === ".git") continue;
      walk(full, acc);
    } else acc.push(full);
  }
  return acc;
}

function attrContent(html, name) {
  const re = new RegExp(`<meta\\b[^>]*\\bname=["']${name}["'][^>]*\\bcontent=["']([^"']*)["']`, "i");
  const alt = new RegExp(`<meta\\b[^>]*\\bcontent=["']([^"']*)["'][^>]*\\bname=["']${name}["']`, "i");
  return ((html.match(re) || html.match(alt) || [])[1] || "").trim();
}

function buildIndexFromHtml(root) {
  const pages = [];
  for (const file of walk(root)) {
    if (!file.endsWith(".html")) continue;
    const rel = path.relative(root, file).split(path.sep).join("/");
    if (rel === "404.html" || rel.includes("mobile-service")) continue;
    const html = fs.readFileSync(file, "utf8");
    if (/noindex/i.test(html) || /http-equiv=["']refresh["']/i.test(html)) continue;
    const title = ((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s+/g, " ").trim();
    const heading = ((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const description = attrContent(html, "description");
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 720);
    let url = "/" + rel;
    if (rel === "index.html") url = "/";
    else if (rel.endsWith("/index.html")) url = "/" + rel.slice(0, -"index.html".length);
    pages.push({ url, path: rel, title, heading, description, text });
  }
  return {
    prices: { oil: "$74.99", alignment: "$99.99", diagnostic: "$159.99", diagnosticFirst: "$87.99", rideshare: "$99.99", prepurchase: "$99.99" },
    pages
  };
}

function topUrl(result) {
  return (result.recommended && result.recommended.url) || "";
}

const sourceIndex = buildIndexFromHtml(ROOT);
let index = sourceIndex;
if (siteDir) {
  const built = path.join(siteDir, "search.json");
  assert("built search.json exists", fs.existsSync(built), built);
  if (fs.existsSync(built)) {
    index = JSON.parse(fs.readFileSync(built, "utf8"));
    assert("built index has pages", Array.isArray(index.pages) && index.pages.length > 50, String(index.pages && index.pages.length));
    assert("built index uses business oil price", index.prices && index.prices.oil === "$74.99", JSON.stringify(index.prices));
    const urls = index.pages.map((page) => page.url);
    assert("index excludes noindex redirects", !urls.some((url) => /\/brake-repair\.html$/.test(url)));
    assert("index excludes 404", !urls.some((url) => /404/.test(url)));
    assert("index excludes mobile service", !urls.some((url) => /mobile-service/.test(url)));
    assert("index includes oil change", urls.includes("/oil-change-colorado-springs.html"));
    assert("index includes a new-style service page", urls.includes("/brake-repair-colorado-springs.html"));
    assert("index includes VIN Decoder page", urls.includes("/vin-validator.html"));
    const encoded = index.pages.filter((page) => /&amp;|&lt;|&gt;|&quot;/.test([page.title, page.heading, page.description, page.text].join(" ")));
    assert("built index decodes HTML entities", encoded.length === 0, encoded.slice(0, 3).map((page) => page.url + " " + page.title).join(" | "));
    const dirty = index.pages.filter((page) => {
      const blob = [page.title, page.heading, page.description, page.text].join(" ");
      return blob.includes("<") || blob.includes("</") || blob.includes("&lt;") || blob.includes("TRUEFIX27");
    });
    assert("built index has plain page text", dirty.length === 0, dirty.slice(0, 5).map((page) => page.url).join(" | "));
    assert("built index excludes Spanish and English redirect folders", !urls.some((url) => url === "/es/" || url === "/en/" || url.startsWith("/es/") || url.startsWith("/en/")));
  }
}

const examples = [
  ["car shakes when braking", "/brake-repair-colorado-springs.html"],
  ["pulls to the right", "/alignment-colorado-springs.html"],
  ["heater blowing cold", "/car-heater-repair-colorado-springs.html"],
  ["clicking when turning", "/cv-axle-repair-colorado-springs.html"],
  ["chevy silverado", "/vehicles/chevrolet-colorado-springs.html"],
  ["yellow horseshoe light", "/warning-lights.html?light=tire"],
  ["how much for an oil change", "/oil-change-colorado-springs.html"]
];

for (const [query, url] of examples) {
  const result = engine.search(query, index);
  assert("example: " + query, topUrl(result).split("?")[0] === url.split("?")[0] && topUrl(result).indexOf(url.split("?")[0]) === 0, topUrl(result));
  if (query.indexOf("oil change") !== -1) {
    assert("oil change shows real price", result.recommended && result.recommended.price === "$74.99", result.recommended && result.recommended.price);
  }
  if (query.indexOf("braking") !== -1) {
    assert("brake suggestion is not a diagnosis", /not a diagnosis/i.test(result.note || ""));
  }
}

const typos = [
  ["braks", "/brake-repair-colorado-springs.html"],
  ["breaks", "/brake-repair-colorado-springs.html"],
  ["brake", "/brake-repair-colorado-springs.html"],
  ["allignment", "/alignment-colorado-springs.html"],
  ["alingment", "/alignment-colorado-springs.html"],
  ["alignmnet", "/alignment-colorado-springs.html"],
  ["oil chnage", "/oil-change-colorado-springs.html"],
  ["chek engine", "/check-engine-light-colorado-springs.html"],
  ["check engin", "/check-engine-light-colorado-springs.html"],
  ["tranny", "/transmission-repair-colorado-springs.html"],
  ["battary", "/battery-replacement-colorado-springs.html"],
  ["deisel", "/diesel/"],
  ["diesel", "/diesel/"]
];
for (const [query, url] of typos) {
  const result = engine.search(query, index);
  const hit = resultUrls(result);
  const top = topUrl(result);
  const sensible = hit.indexOf(url) !== -1 && (query === "diesel" || query === "deisel" || top.indexOf(url) === 0 || hit.indexOf(url) !== -1);
  assert("typo: " + query, sensible, top + " | " + hit);
}

const code = engine.search("P0300", index);
assert("exact OBD code ranks Code Lookup first", topUrl(code).indexOf("/code-lookup.html?code=P0300") === 0, topUrl(code));

assert("privacy blocks VIN", engine.inspectPrivacy("1HGCM82633A004352").blocked === true);
assert("privacy blocks phone", engine.inspectPrivacy("call me at 719-555-0199").blocked === true);
assert("privacy blocks email", engine.inspectPrivacy("owner@example.com").blocked === true);
assert("privacy allows symptom search", engine.inspectPrivacy("car shakes when braking").blocked === false);
assert("privacy blocks percent-encoded VIN", engine.inspectPrivacy("1HGCM82633A004352".split("").map((ch) => "%" + ch.charCodeAt(0).toString(16).toUpperCase()).join("")).blocked === true);
assert("privacy blocks percent-encoded phone", engine.inspectPrivacy("719%2D555%2D0199").blocked === true);
assert("privacy blocks percent-encoded email", engine.inspectPrivacy("owner%40example.com").blocked === true);
assert("privacy decode ignores malformed percents", engine.inspectPrivacy("10% off oil change").blocked === false);
assert("encoded VIN search stays blocked", engine.search("owner%40example.com", index).privacy.blocked === true);
assert("analytics sanitizer drops VIN", engine.sanitizeForAnalytics("1HGCM82633A004352") === "");
assert("analytics sanitizer drops phone", engine.sanitizeForAnalytics("719-555-0199") === "");
assert("analytics sanitizer drops email", engine.sanitizeForAnalytics("owner@example.com") === "");
assert("analytics sanitizer keeps ordinary query", engine.sanitizeForAnalytics("oil change") === "oil change");

const vinResult = engine.search("1HGCM82633A004352", index);
assert("VIN search returns privacy note", vinResult.privacy.blocked && /VIN Decoder/.test(vinResult.note || ""));

assert("blocks Porsche promotion", engine.search("porsche repair", index).noResults === true);
assert("blocks Jaguar promotion", engine.search("jaguar service", index).noResults === true);
assert("blocks tire sales", engine.search("tire sales", index).noResults === true);
assert("blocks emissions testing", engine.search("emissions testing", index).noResults === true);
assert("blocks DMV VIN", engine.search("dmv vin inspection", index).noResults === true);
assert("blocks CV boot", engine.search("cv boot replacement", index).noResults === true);
for (const query of ["mobile", "mobile service", "mobile mechanic", "mobile maintenance"]) {
  const mobile = engine.search(query, index);
  assert(
    query + " shows the limited mobile maintenance result",
    mobile.noResults === false &&
      mobile.recommended &&
      mobile.recommended.title === "Limited mobile maintenance, call to book" &&
      mobile.recommended.url === "/mobile-service-colorado-springs.html" &&
      mobile.recommended.callHref === "tel:+17198773191" &&
      !(mobile.tools || []).length &&
      !(mobile.pages || []).length,
    JSON.stringify(mobile.recommended)
  );
}

const empty = engine.search("", index);
assert("empty state lists common searches", empty.empty && empty.common && empty.common.length === 5);
assert("common oil change has price", empty.common[0].price === "$74.99");

assert("escapeHtml encodes markup", engine.escapeHtml('<img src=x onerror=alert(1)>') === "&lt;img src=x onerror=alert(1)&gt;");

function resultUrls(result) {
  const urls = [];
  if (result.recommended) urls.push(result.recommended.url);
  for (const key of ["tools", "guides", "vehicles", "pages"]) {
    for (const item of result[key] || []) urls.push(item.url);
  }
  return urls.join(" ");
}

const acHot = engine.search("ac blowing hot", index);
assert("ac blowing hot recommends AC repair", topUrl(acHot).indexOf("/air-conditioning-repair-colorado-springs.html") === 0, topUrl(acHot));
assert("ac blowing hot drops unrelated wiper results", resultUrls(acHot).indexOf("wiper") === -1, resultUrls(acHot));

const place = engine.search("Colorado Springs", index);
assert("Colorado Springs does not recommend Chevrolet", topUrl(place).indexOf("/vehicles/chevrolet") === -1, topUrl(place) + " " + resultUrls(place));
assert("colorado alone does not map to Chevrolet", engine.search("colorado", index).recommended == null || String(engine.search("colorado", index).recommended.url).indexOf("chevrolet") === -1);
const chevyColorado = engine.search("chevy colorado", index);
assert("chevy colorado still finds Chevrolet", resultUrls(chevyColorado).indexOf("/vehicles/chevrolet-colorado-springs.html") !== -1, resultUrls(chevyColorado));

const services = engine.search("services", index);
const servicesTitle = ((services.pages || []).concat(services.recommended ? [services.recommended] : [])).map((item) => item.title).join(" ");
assert("services titles decode ampersands", servicesTitle.indexOf("&amp;") === -1, servicesTitle);

const rotation = engine.search("tire rotation", index);
assert("tire rotation copy matches the service page", rotation.recommended && /free tire rotation with every oil change/i.test(rotation.recommended.desc || "") && !/available on its own/i.test(rotation.recommended.desc || ""), rotation.recommended && rotation.recommended.desc);
assert("hand-written search copy avoids unsupported claims", !/available on its own/i.test(fs.readFileSync(path.join(ROOT, "js/search-engine.js"), "utf8")));

const hubs = [
  ["all services", "/services.html"],
  ["services", "/services.html"],
  ["prices", "/pricing.html"],
  ["cost", "/pricing.html"],
  ["contact", "/contact.html"],
  ["hours", "/contact.html"],
  ["location", "/contact.html"],
  ["address", "/contact.html"],
  ["reviews", "/reviews.html"],
  ["coupons", "/coupons.html"],
  ["discounts", "/coupons.html"],
  ["financing", "/financing-colorado-springs.html"],
  ["vehicles", "/vehicles.html"],
  ["tools", "/toolbox.html"],
  ["warranty", "/warranty-and-repair-terms.html"],
  ["about", "/about.html"]
];
for (const [query, url] of hubs) {
  const result = engine.search(query, index);
  assert("hub: " + query, topUrl(result) === url, topUrl(result));
}
assert("services ranks the services hub first", topUrl(engine.search("services", index)) === "/services.html");
assert("Colorado Springs leads with the home page", topUrl(engine.search("Colorado Springs", index)) === "/");
assert("mechanic near me leads with the home page", topUrl(engine.search("mechanic near me", index)) === "/");

const exactServices = [
  ["brake pads", "/brake-pads-colorado-springs.html"],
  ["brake rotors", "/brake-rotors-colorado-springs.html"],
  ["brake calipers", "/brake-calipers-colorado-springs.html"],
  ["drum brakes", "/drum-brakes-colorado-springs.html"]
];
for (const [query, url] of exactServices) {
  const result = engine.search(query, index);
  const urls = resultUrls(result);
  assert("exact service ranks first: " + query, topUrl(result) === url, topUrl(result) + " | " + urls);
  assert("exact service keeps Brake Repair below: " + query, urls.indexOf("/brake-repair-colorado-springs.html") !== -1, urls);
}

const keep = [
  ["squeaky brakes", "/brake-repair-colorado-springs.html"],
  ["allignment", "/alignment-colorado-springs.html"],
  ["chevy", "/vehicles/chevrolet-colorado-springs.html"],
  ["P0420", "/code-lookup.html"],
  ["tire pressure light", "/warning-lights.html"],
  ["oil change", "/oil-change-colorado-springs.html"],
  ["fleet", "/fleet-auto-repair-colorado-springs.html"]
];
for (const [query, url] of keep) {
  const result = engine.search(query, index);
  const hit = topUrl(result) + " " + resultUrls(result);
  assert("keeps query: " + query, hit.indexOf(url) !== -1 && (query === "fleet" || topUrl(result).indexOf(url) === 0), hit);
}
assert("battery replacement title is the service name", /Battery Replacement/.test(((index.pages || []).find((page) => page.url === "/battery-replacement-colorado-springs.html") || {}).title || ""));
assert("battery testing is not a separate indexed service", !((index.pages || []).some((page) => /battery test/i.test(page.title || "") && /battery-replacement/.test(page.url || ""))));

async function runBrowserChecks() {
  if (!siteDir) return;
  const staticOnly = args.includes("--static-only");
  const home = fs.readFileSync(path.join(siteDir, "index.html"), "utf8");
  const inner = fs.readFileSync(path.join(siteDir, "oil-change-colorado-springs.html"), "utf8");
  assert("homepage has search button", home.includes("tfa-search-btn"));
  assert("inner page has search button", inner.includes("tfa-search-btn"));
  assert("search boot is present", home.includes("search-boot.js"));
  assert("search index is not loaded on page HTML", !home.includes("search.json") && !home.includes("site-search.js"));
  for (const rel of [
    "alignment-colorado-springs.html",
    "catalytic-converter-colorado-springs.html",
    "differential-repair-colorado-springs.html",
    "ecu-transmission-programming-colorado-springs.html",
    "exhaust-repair-colorado-springs.html",
    "injector-services-colorado-springs.html",
    "rideshare-inspection-colorado-springs.html"
  ]) {
    const html = fs.readFileSync(path.join(siteDir, rel), "utf8");
    assert(rel + " has search button", html.includes("tfa-search-btn"));
  }
  if (staticOnly) return;

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    assert("playwright available for search dialog checks", false, "Playwright is not installed");
    return;
  }
  const http = await import("node:http");
  const server = await new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let file = path.join(siteDir, urlPath === "/" ? "index.html" : urlPath);
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404);
        res.end("missing");
        return;
      }
      const ext = path.extname(file).toLowerCase();
      const type = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" }[ext] || "application/octet-stream";
      res.writeHead(200, { "content-type": type });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, "127.0.0.1", () => resolve(srv));
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  try {
    await page.goto(origin + "/alignment-colorado-springs.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await page.click(".tfa-search-btn");
    await page.waitForSelector("#tfa-search-input", { timeout: 5000 });
    await page.fill("#tfa-search-input", "oil change");
    await page.waitForSelector("#tfa-search-overlay[data-ready='1'] #tfa-search-input", { timeout: 5000 });
    await page.fill("#tfa-search-input", "");
    await page.type("#tfa-search-input", "brake pads", { delay: 0 });
    await page.keyboard.press("Enter");
    await page.waitForURL(/brake-pads-colorado-springs\.html/, { timeout: 5000 });
    assert("Enter after fast typing opens the current query", page.url().includes("brake-pads-colorado-springs.html"), page.url());

    await page.goto(origin + "/alignment-colorado-springs.html?no_analytics=1", { waitUntil: "domcontentloaded" });
    await page.click(".tfa-search-btn");
    await page.waitForSelector("#tfa-search-overlay[data-ready='1'] #tfa-search-input", { timeout: 5000 });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement && document.activeElement.classList.contains("tfa-search-btn"));
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("tfa-search-btn"));
    assert("Escape returns focus to the search button", focused);
  } catch (err) {
    assert("search dialog browser checks", false, err.message);
  } finally {
    await browser.close();
    server.close();
  }
}

await runBrowserChecks();
console.log("\n" + passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
