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
  ["allignment", "/alignment-colorado-springs.html"],
  ["oil chnage", "/oil-change-colorado-springs.html"],
  ["chek engine", "/check-engine-light-colorado-springs.html"]
];
for (const [query, url] of typos) {
  const result = engine.search(query, index);
  const hit = topUrl(result) + " " + (result.tools || []).map((item) => item.url).join(" ") + " " + (result.pages || []).map((item) => item.url).join(" ");
  assert("typo: " + query, hit.indexOf(url) !== -1, hit);
}

const code = engine.search("P0300", index);
assert("exact OBD code ranks Code Lookup first", topUrl(code).indexOf("/code-lookup.html?code=P0300") === 0, topUrl(code));

assert("privacy blocks VIN", engine.inspectPrivacy("1HGCM82633A004352").blocked === true);
assert("privacy blocks phone", engine.inspectPrivacy("call me at 719-555-0199").blocked === true);
assert("privacy blocks email", engine.inspectPrivacy("owner@example.com").blocked === true);
assert("privacy allows symptom search", engine.inspectPrivacy("car shakes when braking").blocked === false);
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
assert("blocks mobile service", engine.search("mobile service", index).noResults === true);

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

if (siteDir) {
  const home = fs.readFileSync(path.join(siteDir, "index.html"), "utf8");
  const inner = fs.readFileSync(path.join(siteDir, "oil-change-colorado-springs.html"), "utf8");
  assert("homepage has search button", home.includes("tfa-search-btn"));
  assert("inner page has search button", inner.includes("tfa-search-btn"));
  assert("search boot is present", home.includes("search-boot.js"));
  assert("search index is not loaded on page HTML", !home.includes("search.json") && !home.includes("site-search.js"));
}

console.log("\n" + passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
