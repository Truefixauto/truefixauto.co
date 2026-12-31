#!/usr/bin/env node
/**
 * TrueFix Auto pre-deploy QA.
 *
 *   node scripts/site-qa.mjs --site _site
 *   node scripts/site-qa.mjs --site _site --browser
 *   node scripts/site-qa.mjs --site _site --browser --browser-only --pages-file pages.txt --shard 1/3
 *
 * Static checks need only Node. --browser also needs Playwright Chromium.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHOP_ID = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
const SITE_ORIGIN = "https://truefixauto.co";
const TOOLBOX_PAGES = new Set([
  "toolbox.html",
  "code-lookup.html",
  "obd2-code-lookup.html",
  "warning-lights.html",
  "vin-validator.html",
  "sample-inspection.html",
  "fluid-check-guide.html",
  "fluid-color-checker.html",
  "whats-due.html",
  "recall-checker.html",
  "is-it-safe-to-drive.html",
  "jump-start-a-car.html",
  "changing-a-flat-tire.html",
  "checking-engine-oil.html",
  "checking-tire-pressure.html",
  "checking-coolant.html",
  "replacing-wiper-blades.html",
  "first-car-checklist.html",
  "replacing-engine-air-filter.html",
  "replacing-cabin-air-filter.html",
  "topping-off-washer-fluid.html",
  "checking-brake-fluid.html",
  "cleaning-battery-corrosion.html",
]);
const FOOTER_SOCIAL_ORDER = [
  "instagram.com/truefixauto_",
  "facebook.com/Truefixauto",
  "tiktok.com/@truefixauto_",
  "youtube.com/@TrueFix_Auto",
  "threads.com/@truefixauto_",
  "g.page/r/Cf675UIvfS3-EAE/review",
];

const args = process.argv.slice(2);
const siteDir = path.resolve(ROOT, argValue("--site") || "_site");
const runBrowser = args.includes("--browser");
const browserOnly = args.includes("--browser-only");
const skipVin = args.includes("--skip-vin");
const vinOnly = args.includes("--vin-only");
const browserLimit = Number(argValue("--browser-limit") || "0");
const pagesFile = argValue("--pages-file");
const shardSpec = argValue("--shard");
const browserConcurrency = Math.max(1, Number(argValue("--browser-concurrency") || process.env.QA_BROWSER_CONCURRENCY || "1"));

function argValue(flag) {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : "";
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function relSite(file) {
  return path.relative(siteDir, file).split(path.sep).join("/");
}

function isRedirect(html) {
  return /http-equiv=["']refresh["']/i.test(html);
}

function attr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  return m ? m[2] ?? m[3] ?? m[4] ?? "" : null;
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
}

function localPathFromUrl(fromFile, raw) {
  if (!raw) return null;
  let href = decodeEntities(raw.trim());
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:") || href.startsWith("data:")) {
    return null;
  }
  if (/^https?:\/\//i.test(href)) {
    try {
      const u = new URL(href);
      if (u.hostname !== "truefixauto.co" && u.hostname !== "www.truefixauto.co") return null;
      href = u.pathname + u.search;
    } catch {
      return { error: `invalid URL ${raw}` };
    }
  }
  href = href.split("#")[0].split("?")[0];
  if (!href) return null;
  let target;
  if (href.startsWith("/")) target = path.join(siteDir, href.slice(1));
  else target = path.resolve(path.dirname(fromFile), href);
  return { target, href };
}

function fileExistsForUrl(target) {
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    return fs.existsSync(path.join(target, "index.html"));
  }
  if (!path.extname(target) && fs.existsSync(target + ".html")) return true;
  if (fs.existsSync(path.join(target, "index.html"))) return true;
  return false;
}

function imageSize(file) {
  try {
    const buf = fs.readFileSync(file);
    if (buf.length < 24) return null;
    if (buf[0] === 0x89 && buf[1] === 0x50) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i < buf.length - 8) {
        if (buf[i] !== 0xff) { i += 1; continue; }
        const marker = buf[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        }
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
        const len = buf.readUInt16BE(i + 2);
        i += 2 + len;
      }
    }
    if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const four = buf.toString("ascii", 12, 16);
      if (four === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      if (four === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      if (four === "VP8L") {
        const bits = buf.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
  } catch {
    return null;
  }
  return null;
}

function collectSrcset(value) {
  return String(value || "")
    .split(",")
    .map((part) => part.trim().split(/\s+/)[0])
    .filter(Boolean);
}

class Report {
  constructor() {
    this.failures = [];
    this.checks = 0;
    this.byGroup = {};
  }
  check(group) {
    this.checks += 1;
    this.byGroup[group] = this.byGroup[group] || { checks: 0, failures: 0 };
    this.byGroup[group].checks += 1;
  }
  fail(group, file, message) {
    this.failures.push({ group, file, message });
    this.byGroup[group] = this.byGroup[group] || { checks: 0, failures: 0 };
    this.byGroup[group].failures += 1;
  }
}

function readPromoExpiry() {
  const promoPath = path.join(ROOT, "_data", "promo.yml");
  if (!fs.existsSync(promoPath)) return null;
  const text = fs.readFileSync(promoPath, "utf8");
  const active = /^active:\s*true\s*$/m.test(text);
  const iso = (text.match(/^expires_iso:\s*"([^"]+)"/m) || [])[1] || "";
  const code = (text.match(/^code:\s*(\S+)/m) || [])[1] || "";
  return { active, iso, code, expiresMs: iso ? Date.parse(iso) : NaN };
}

function runStatic() {
  const report = new Report();
  if (!fs.existsSync(siteDir)) {
    report.fail("setup", siteDir, "Built site directory is missing. Run jekyll build first.");
    return report;
  }

  const files = walk(siteDir);
  const htmlFiles = files.filter((f) => f.endsWith(".html"));
  const titles = new Map();
  const promo = readPromoExpiry();

  for (const file of htmlFiles) {
    const rel = relSite(file);
    const html = fs.readFileSync(file, "utf8");
    const redirect = isRedirect(html);

    report.check("links");
    const hrefs = [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)].map((m) => m[1]);
    const srcsets = [...html.matchAll(/\bsrcset=["']([^"']+)["']/gi)].flatMap((m) => collectSrcset(m[1]));
    for (const raw of [...hrefs, ...srcsets]) {
      const resolved = localPathFromUrl(file, raw);
      if (!resolved) continue;
      if (resolved.error) {
        report.fail("links", rel, resolved.error);
        continue;
      }
      if (!fileExistsForUrl(resolved.target)) {
        report.fail("links", rel, `missing local target ${raw}`);
      }
    }

    if (redirect) continue;

    report.check("html-lang");
    if (!/<html\b[^>]*\blang=["'][a-zA-Z-]+["']/i.test(html)) {
      report.fail("html-lang", rel, "missing <html lang>");
    }

    report.check("title");
    const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    if (titleMatches.length === 0) report.fail("title", rel, "missing <title>");
    if (titleMatches.length > 1) report.fail("title", rel, "duplicate <title> tags");
    const title = titleMatches[0] ? titleMatches[0][1].replace(/\s+/g, " ").trim() : "";
    if (title) {
      if (!titles.has(title)) titles.set(title, []);
      titles.get(title).push(rel);
    }

    report.check("description");
    if (!/<meta\b[^>]*\bname=["']description["'][^>]*\bcontent=["'][^"']+["']/i.test(html) &&
        !/<meta\b[^>]*\bcontent=["'][^"']+["'][^>]*\bname=["']description["']/i.test(html)) {
      report.fail("description", rel, "missing meta description");
    }

    report.check("canonical");
    const canon = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i);
    if (!canon) report.fail("canonical", rel, "missing canonical URL");
    else {
      const href = attr(canon[0], "href") || "";
      if (!href.startsWith(SITE_ORIGIN)) report.fail("canonical", rel, `invalid canonical ${href}`);
    }

    report.check("jsonld");
    const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    blocks.forEach((block, i) => {
      const raw = block[1].trim();
      if (!raw) {
        report.fail("jsonld", rel, `empty JSON-LD block ${i + 1}`);
        return;
      }
      try {
        JSON.parse(raw);
      } catch (err) {
        report.fail("jsonld", rel, `invalid JSON-LD block ${i + 1}: ${err.message}`);
      }
    });

    report.check("policy");
    if (/Cowboy Lopez/i.test(html)) report.fail("policy", rel, 'forbidden phrase "Cowboy Lopez"');
    const footer = (html.match(/<footer\b[\s\S]*?<\/footer>/i) || [])[0] || "";
    if (footer && (/yelp\.com/i.test(footer) || /linkedin\.com/i.test(footer))) {
      report.fail("policy", rel, "Yelp or LinkedIn appears in the footer");
    }
    if (footer) {
      const social = (footer.match(/footer-social[\s\S]*?<\/div>/i) || [])[0] || "";
      if (social) {
        let last = -1;
        for (const needle of FOOTER_SOCIAL_ORDER) {
          const idx = social.toLowerCase().indexOf(needle.toLowerCase());
          if (idx === -1) report.fail("policy", rel, `footer social missing ${needle}`);
          else if (idx < last) report.fail("policy", rel, "footer social links are out of order");
          last = Math.max(last, idx);
        }
      }
    }
    if (rel.endsWith("recall-checker.html") && /ALL CLEAR/i.test(html)) {
      report.fail("policy", rel, 'Recall Checker still says "ALL CLEAR"');
    }
    if (TOOLBOX_PAGES.has(path.basename(rel)) && /tfa-drive-launch/.test(html)) {
      report.fail("policy", rel, "floating yellow car launcher is present on a Toolbox or guide page");
    }
    if (/diagnostic/i.test(html) && /waived/i.test(html) && !/full recommended repair/i.test(html)) {
      report.fail("policy", rel, "diagnostic waiver wording is missing \"full recommended repair\"");
    }
    if (/onShowBooking/.test(html) && /location\.href\s*=\s*['"]tel:/.test(html)) {
      report.fail("booking", rel, "booking control still auto-dials when the scheduler is unavailable");
    }
    if (/hero-shop|shop-bays\.webp/.test(html) && /<img\b[^>]*hero-shop[^>]*loading=["']lazy["']/.test(html)) {
      report.fail("performance", rel, "homepage LCP hero image is lazy-loaded");
    }
    if (promo && /application\/ld\+json/i.test(html)) {
      const offerBlocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      for (const block of offerBlocks) {
        let data;
        try { data = JSON.parse(block[1]); } catch { continue; }
        const nodes = Array.isArray(data) ? data : [data];
        for (const node of nodes) {
          if (!node || node["@type"] !== "Offer" || !node.validThrough) continue;
          const through = Date.parse(node.validThrough);
          if (Number.isFinite(through) && Date.now() > through) {
            report.fail("policy", rel, `expired promo validThrough ${node.validThrough} is still hardcoded in schema`);
          }
          if (promo.active && promo.iso && node.validThrough !== promo.iso && /oil change/i.test(String(node.category || node.name || ""))) {
            report.fail("policy", rel, `promo Offer validThrough ${node.validThrough} does not match _data/promo.yml`);
          }
        }
      }
      if (/Christmas Deal/i.test(html) && /"@type"\s*:\s*"Offer"/.test(html)) {
        report.fail("policy", rel, "expired Christmas promo is still hardcoded in schema");
      }
    }

    report.check("tekmetric");
    const bookingHrefs = [...html.matchAll(/https:\/\/booking\.tekmetric\.com\/[^"' \s]*/gi)].map((m) => m[0]);
    for (const href of bookingHrefs) {
      if (!href.includes(SHOP_ID)) report.fail("tekmetric", rel, `Tekmetric booking link missing shop id: ${href}`);
    }
    const showCalls = [...html.matchAll(/onShowBooking\((['"])(.*?)\1\)/g)];
    for (const call of showCalls) {
      if (call[2] !== SHOP_ID) report.fail("tekmetric", rel, `onShowBooking shop id is ${call[2]}`);
    }

    report.check("a11y-img");
    for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
      if (!/\balt\s*=/.test(tag)) report.fail("a11y-img", rel, `image missing alt: ${tag.slice(0, 120)}`);
    }

    report.check("images");
    for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
      const src = (attr(tag, "src") || "").split("?")[0];
      if (!src || /^https?:/i.test(src) || src.startsWith("data:")) continue;
      const resolved = localPathFromUrl(file, src);
      if (!resolved || resolved.error || !fileExistsForUrl(resolved.target)) {
        report.fail("images", rel, `missing image ${src}`);
        continue;
      }
      const width = Number(attr(tag, "width") || 0);
      const height = Number(attr(tag, "height") || 0);
      if (!width || !height) {
        report.fail("images", rel, `image missing width/height: ${src}`);
        continue;
      }
      if (/logo/i.test(src)) continue;
      const actual = imageSize(resolved.target);
      if (actual && (actual.width !== width || actual.height !== height)) {
        report.fail("images", rel, `image dimension mismatch ${src}: html ${width}x${height}, file ${actual.width}x${actual.height}`);
      }
    }

    report.check("vin-privacy");
    if (/\?vin=/i.test(html) || /[?&]vin=/i.test(html)) {
      report.fail("vin-privacy", rel, "built HTML still contains a VIN query parameter");
    }

    report.check("pricing");
    if (/first visit ever/i.test(html) && /diagnostic/i.test(html)) {
      if (!/\$87\.99/.test(html)) report.fail("pricing", rel, "first-visit diagnostic price $87.99 is missing");
      if (!/\$159\.99/.test(html)) report.fail("pricing", rel, "standard diagnostic price $159.99 is missing");
      if (/waived/i.test(html) && !/full recommended repair/i.test(html)) {
        report.fail("pricing", rel, "diagnostic waiver wording is missing \"full recommended repair\"");
      }
    }

    report.check("a11y-h1");
    const h1s = html.match(/<h1\b/gi) || [];
    if (h1s.length === 0) report.fail("a11y-h1", rel, "missing <h1>");
    if (h1s.length > 1) report.fail("a11y-h1", rel, `multiple <h1> tags (${h1s.length})`);

    report.check("a11y-buttons");
    for (const tag of html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) || []) {
      const open = tag.match(/<button\b[^>]*>/i)[0];
      const inner = tag.replace(/<button\b[^>]*>/i, "").replace(/<\/button>/i, "");
      const text = stripTags(inner).replace(/\s+/g, " ").trim();
      const labelled = attr(open, "aria-label") || attr(open, "aria-labelledby") || attr(open, "title");
      if (!text && !labelled) report.fail("a11y-buttons", rel, `unlabeled button: ${open.slice(0, 140)}`);
    }

    report.check("a11y-inputs");
    const labelsFor = new Set([...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map((m) => m[1]));
    for (const tag of html.match(/<(input|select|textarea)\b[^>]*>/gi) || []) {
      const type = (attr(tag, "type") || "text").toLowerCase();
      if (["hidden", "submit", "button", "image", "reset"].includes(type)) continue;
      if ((attr(tag, "name") || "") === "_honey") continue;
      const id = attr(tag, "id");
      const labelled = attr(tag, "aria-label") || attr(tag, "aria-labelledby") || attr(tag, "title") || (id && labelsFor.has(id));
      const wrapped = id ? false : /<label\b[^>]*>[\s\S]*$/.test(html.slice(Math.max(0, html.indexOf(tag) - 200), html.indexOf(tag)));
      if (!labelled && !wrapped) {
        // wrapping <label> ... <input> is valid even without for=
        const idx = html.indexOf(tag);
        const before = html.lastIndexOf("<label", idx);
        const close = html.lastIndexOf("</label>", idx);
        const inLabel = before !== -1 && before > close;
        if (!inLabel) report.fail("a11y-inputs", rel, `unlabeled form control: ${tag.slice(0, 140)}`);
      }
    }
  }

  report.check("title-unique");
  for (const [title, pages] of titles) {
    if (pages.length > 1) report.fail("title-unique", pages.join(", "), `duplicate title "${title}"`);
  }

  const genericSign = /This sign is worth a look|This note is here so the reason for the check stays clear/i;
  const siteJsPath = path.join(siteDir, "js", "site.js");
  report.check("sign-why");
  if (!fs.existsSync(siteJsPath)) {
    report.fail("sign-why", "js/site.js", "built site.js is missing");
  } else {
    const siteJs = fs.readFileSync(siteJsPath, "utf8");
    if (genericSign.test(siteJs)) {
      report.fail("sign-why", "js/site.js", "generic symptom fallback text is still in site.js");
    }
    if (!/data-why/.test(siteJs)) {
      report.fail("sign-why", "js/site.js", "armSigns no longer reads data-why from each card");
    }
  }
  for (const file of htmlFiles) {
    const rel = relSite(file);
    const html = fs.readFileSync(file, "utf8");
    if (isRedirect(html)) continue;
    const cards = [...html.matchAll(/<div\b([^>]*)>/gi)].filter((card) => {
      const className = attr(`<div${card[1]}>`, "class") || "";
      return className.split(/\s+/).includes("sign");
    });
    if (!cards.length) continue;
    for (const card of cards) {
      report.check("sign-why");
      const tag = `<div${card[1]}>`;
      const className = attr(tag, "class") || "";
      const after = html.slice(card.index + card[0].length, card.index + card[0].length + 800);
      const label = stripTags((after.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i) || [])[1] || "").replace(/\s+/g, " ").trim();
      if (/\bsign-plain\b/.test(className)) {
        if (attr(tag, "data-why")) {
          report.fail("sign-why", rel, `plain card "${label}" should not carry expandable details`);
        }
        continue;
      }
      const why = decodeEntities(attr(tag, "data-why") || "").replace(/\s+/g, " ").trim();
      if (!why) report.fail("sign-why", rel, `symptom card "${label}" is missing a specific data-why explanation`);
      else if (genericSign.test(why)) report.fail("sign-why", rel, `symptom card "${label}" still uses generic fallback text`);
      else if (why.length < 40) report.fail("sign-why", rel, `symptom card "${label}" explanation is too short`);
    }
  }

  const closingHeading = /<h2\b[^>]*>\s*(Why Choose TrueFix Auto|Before you come in|Other work we do)\s*<\/h2>/i;
  const otherWorkHeading = /<h2\b[^>]*>\s*Other work we do\s*<\/h2>/i;
  const allowedAfterOtherWork = /^(happy customers)$/i;
  for (const file of htmlFiles) {
    const rel = relSite(file);
    const html = fs.readFileSync(file, "utf8");
    if (isRedirect(html)) continue;
    const main = (html.match(/<main\b[\s\S]*?<\/main>/i) || [])[0];
    if (!main) continue;
    report.check("section-order");
    const closer = closingHeading.exec(main);
    if (closer) {
      const afterCloser = main.slice(closer.index);
      if (/class=["'][^"']*\bsign-row\b/.test(afterCloser)) {
        report.fail("section-order", rel, `sign-row cards appear after "${closer[1]}"`);
      }
    }
    const otherWork = otherWorkHeading.exec(main);
    if (otherWork) {
      const afterOther = main.slice(otherWork.index + otherWork[0].length);
      const laterHeadings = [...afterOther.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
        .map((match) => stripTags(match[1]).replace(/\s+/g, " ").trim())
        .filter(Boolean);
      for (const heading of laterHeadings) {
        if (!allowedAfterOtherWork.test(heading)) {
          report.fail("section-order", rel, `service content "${heading}" appears after "Other work we do"`);
        }
      }
    }
  }

  const sitemapPath = path.join(siteDir, "sitemap.xml");
  report.check("search");
  if (!fs.existsSync(sitemapPath)) {
    report.fail("search", "sitemap.xml", "missing sitemap.xml");
  } else {
    const sitemap = fs.readFileSync(sitemapPath, "utf8");
    const locs = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((m) => m[1].trim());
    for (const loc of locs) {
      let pathname = "/";
      try { pathname = new URL(loc).pathname || "/"; } catch { pathname = loc.replace(/^https?:\/\/[^/]+/, "") || "/"; }
      const rel = pathname === "/" ? "index.html" : pathname.replace(/^\//, "").replace(/\/$/, "/index.html");
      const file = path.join(siteDir, rel);
      report.check("search");
      if (!fs.existsSync(file)) {
        report.fail("search", rel, `sitemap page is missing: ${loc}`);
        continue;
      }
      const html = fs.readFileSync(file, "utf8");
      if (isRedirect(html)) continue;
      if (!html.includes("tfa-search-btn")) report.fail("search", rel, "sitemap page is missing the site search button");
      if (!html.includes("search-boot.js")) report.fail("search", rel, "sitemap page is missing search-boot.js");
    }
  }

  for (const txt of ["llms.txt", "llms-full.txt"]) {
    const full = path.join(siteDir, txt);
    report.check("llms");
    if (!fs.existsSync(full)) {
      report.fail("llms", txt, "missing file");
      continue;
    }
    const text = fs.readFileSync(full, "utf8");
    if (/service@truefixauto\.co/i.test(text) || /@truefixauto\.co/i.test(text)) {
      report.fail("llms", txt, "plain shop email must not appear in llms text files");
    }
    if (/Cowboy Lopez/i.test(text)) report.fail("llms", txt, 'forbidden phrase "Cowboy Lopez"');
  }

  if (promo && promo.active && Number.isFinite(promo.expiresMs) && Date.now() > promo.expiresMs) {
    report.check("promo");
    report.fail("promo", "_data/promo.yml", `promo ${promo.code} is still active after ${promo.iso}`);
  }

  return report;
}

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml",
    ".ico": "image/x-icon",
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

async function waitForLayout(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function mapPool(items, limit, worker) {
  const pending = new Set();
  for (const item of items) {
    const task = Promise.resolve().then(() => worker(item)).finally(() => pending.delete(task));
    pending.add(task);
    if (pending.size >= limit) await Promise.race(pending);
  }
  await Promise.all(pending);
}

function parseShard(spec) {
  if (!spec) return null;
  const match = String(spec).match(/^(\d+)\/(\d+)$/);
  if (!match) throw new Error(`invalid --shard ${spec}, expected i/n`);
  const index = Number(match[1]);
  const total = Number(match[2]);
  if (index < 1 || total < 1 || index > total) throw new Error(`invalid --shard ${spec}`);
  return { index, total };
}

async function runPlaywright(report) {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    report.fail("browser", "playwright", "Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium");
    return;
  }

  let htmlFiles = walk(siteDir)
    .filter((f) => f.endsWith(".html"))
    .filter((f) => !isRedirect(fs.readFileSync(f, "utf8")))
    .map(relSite)
    .sort();
  if (pagesFile) {
    const wanted = new Set(
      fs.readFileSync(path.resolve(pagesFile), "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    );
    htmlFiles = htmlFiles.filter((rel) => wanted.has(rel));
  }
  if (browserLimit > 0) htmlFiles = htmlFiles.slice(0, browserLimit);
  const shard = parseShard(shardSpec);
  const pages = shard ? htmlFiles.filter((_, idx) => idx % shard.total === shard.index - 1) : htmlFiles;
  const server = await startServer();
  const { port } = server.address();
  const browser = await playwright.chromium.launch({ headless: true });
  const viewports = [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ];
  const runPages = !vinOnly;
  const runVin = !skipVin && (!shard || shard.index === 1);

  try {
    if (runPages) {
      console.log(`Browser pages: ${pages.length}${shard ? ` (shard ${shard.index}/${shard.total})` : ""}`);
      for (const viewport of viewports) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          userAgent: `TrueFixSiteQA Playwright ${viewport.name}`,
        });
        await context.route("**/*", (route) => {
          const url = route.request().url();
          if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) {
            return route.abort();
          }
          return route.continue();
        });
        await mapPool(pages, browserConcurrency, async (rel) => {
          report.check(`browser-${viewport.name}`);
          const page = await context.newPage();
          const errors = [];
          page.on("pageerror", (err) => errors.push(String(err.message || err)));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });
          const url = `http://127.0.0.1:${port}/${rel === "index.html" ? "" : rel}?no_analytics=1`;
          try {
            await page.goto(url, { waitUntil: "load", timeout: 30000 });
            await waitForLayout(page);
            const overflow = await page.evaluate(() => {
              const doc = document.documentElement;
              return Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0) - window.innerWidth;
            });
            if (overflow > 1) report.fail(`browser-${viewport.name}`, rel, `horizontal overflow of ${overflow}px at ${viewport.width}x${viewport.height}`);
            const realErrors = errors.filter((text) => !/googletagmanager|google-analytics|clarity\.ms|net::ERR_FAILED|Failed to load resource/i.test(text));
            if (realErrors.length) report.fail(`browser-${viewport.name}`, rel, `JS errors: ${realErrors.slice(0, 3).join(" | ")}`);
          } catch (err) {
            report.fail(`browser-${viewport.name}`, rel, err.message);
          }
          await page.close();
        });
        await context.close();
      }
    }

    if (runVin) {
      const vinContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await vinContext.route("**/*", (route) => {
        const url = route.request().url();
        if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|analytics\.google\.com|G-QNPCPGHSTY|znkiz37swa/i.test(url)) return route.abort();
        return route.continue();
      });
      const vin = "1HGCM82633A004352";
      for (const rel of ["vin-validator.html", "recall-checker.html", "whats-due.html"]) {
        report.check("browser-vin");
        const page = await vinContext.newPage();
        try {
          await page.goto(`http://127.0.0.1:${port}/${rel}?vin=${vin}&no_analytics=1`, { waitUntil: "domcontentloaded", timeout: 30000 });
          await page.waitForFunction(
            (expected) => !location.search.includes("vin=") && (sessionStorage.getItem("tfa-toolbox-vehicle") || "").includes(expected),
            vin,
            { timeout: 5000 }
          );
          const href = page.url();
          if (href.includes(vin) || /[?&]vin=/.test(href)) {
            report.fail("browser-vin", rel, `legacy VIN URL was left in the address bar: ${href}`);
          }
          const stored = await page.evaluate(() => sessionStorage.getItem("tfa-toolbox-vehicle") || "");
          if (!stored.includes(vin)) report.fail("browser-vin", rel, "legacy VIN URL was not saved to sessionStorage");
        } catch (err) {
          report.fail("browser-vin", rel, err.message);
        }
        await page.close();
      }
      report.check("browser-vin");
      const nav = await vinContext.newPage();
      try {
        await nav.goto(`http://127.0.0.1:${port}/vin-validator.html?no_analytics=1`, { waitUntil: "domcontentloaded", timeout: 30000 });
        await nav.fill("#vv-vin", vin);
        await nav.click("#vv-recall");
        await nav.waitForURL(/recall-checker\.html/, { timeout: 5000 });
        if (nav.url().includes(vin) || /[?&]vin=/.test(nav.url())) {
          report.fail("browser-vin", "vin-validator.html", `tool navigation put a VIN in the URL: ${nav.url()}`);
        }
        await nav.goBack();
        await nav.waitForURL(/vin-validator\.html/, { timeout: 5000 });
        if (nav.url().includes(vin)) report.fail("browser-vin", "vin-validator.html", "Back restored a VIN URL");
      } catch (err) {
        report.fail("browser-vin", "vin-validator.html", err.message);
      }
      await nav.close();
      await vinContext.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

function printReport(report) {
  const groups = Object.keys(report.byGroup).sort();
  console.log("TrueFix Auto site QA");
  console.log(`Site: ${siteDir}`);
  console.log(`Checks: ${report.checks}`);
  for (const group of groups) {
    const g = report.byGroup[group];
    console.log(`  ${group}: ${g.checks} checks, ${g.failures} failures`);
  }
  if (!report.failures.length) {
    console.log("Result: 0 failures");
    return;
  }
  console.log(`Result: ${report.failures.length} failures`);
  for (const fail of report.failures.slice(0, 200)) {
    const severity = /vin-privacy|booking|links|jsonld|canonical/.test(fail.group) ? "critical" : "warning";
    console.log(`- [${fail.group}] ${fail.file}: ${fail.message} | severity=${severity} | fix=see docs/qa-findings`);
  }
  if (report.failures.length > 200) console.log(`... ${report.failures.length - 200} more`);
}

const report = browserOnly ? new Report() : runStatic();
if (runBrowser) await runPlaywright(report);
printReport(report);
process.exit(report.failures.length ? 1 : 0);
