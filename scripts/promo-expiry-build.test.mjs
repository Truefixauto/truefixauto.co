#!/usr/bin/env node
/**
 * Build the site with a simulated date after promo expiry and confirm
 * expired offers are absent from raw HTML and JSON-LD.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const promoPath = path.join(ROOT, "_data", "promo.yml");
const dest = path.join(ROOT, "_site-promo-expired");
const original = fs.readFileSync(promoPath, "utf8");

function assert(name, cond, detail) {
  if (!cond) {
    console.error("FAIL  " + name + (detail ? " — " + detail : ""));
    process.exitCode = 1;
    return;
  }
  console.log("ok  " + name);
}

try {
  const expired = original.replace(
    /expires_iso:\s*"[^"]+"/,
    'expires_iso: "2020-01-02T17:00:00-07:00"'
  );
  if (expired === original) throw new Error("could not simulate expiry in promo.yml");
  fs.writeFileSync(promoPath, expired);
  fs.rmSync(dest, { recursive: true, force: true });
  const build = spawnSync("bundle", ["exec", "jekyll", "build", "--source", ROOT, "--destination", dest], {
    encoding: "utf8"
  });
  if (build.status !== 0) {
    console.error(build.stdout || "");
    console.error(build.stderr || "");
    throw new Error("jekyll build failed for expired promo");
  }

  const pages = ["index.html", "coupons.html", "specials.html"];
  for (const page of pages) {
    const html = fs.readFileSync(path.join(dest, page), "utf8");
    assert(page + " omits TRUEFIX27", !/TRUEFIX27/.test(html));
    assert(page + " omits promo JSON-LD", !/tfa-promo-jsonld/.test(html));
    assert(page + " omits holiday promo bar", !/id="tfa-holiday"/.test(html));
  }
  const coupons = fs.readFileSync(path.join(dest, "coupons.html"), "utf8");
  assert("expired coupons keep #active-promo fallback", /id="active-promo"/.test(coupons));
  assert("expired coupons explain the offer ended", /No current oil-change promotion/.test(coupons));
} finally {
  fs.writeFileSync(promoPath, original);
  fs.rmSync(dest, { recursive: true, force: true });
}

if (!process.exitCode) console.log("promo expiry build tests passed");
