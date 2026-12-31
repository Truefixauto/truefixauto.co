#!/usr/bin/env node
/**
 * Choose which built HTML pages Site QA should open in a browser.
 *
 *   node scripts/qa-browser-pages.mjs --site _site --scope full
 *   node scripts/qa-browser-pages.mjs --site _site --scope pr --base origin/main
 *
 * PR scope always includes a representative template set, plus any HTML pages
 * changed in the diff. Shared CSS/JS/includes/_data/_config fall back to that
 * representative set so layout and script regressions still get coverage.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function argValue(flag) {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : "";
}

const siteDir = path.resolve(ROOT, argValue("--site") || "_site");
const scope = argValue("--scope") || "full";
const base = argValue("--base") || "";
const outFile = argValue("--out") || "";

const REPRESENTATIVE = [
  "index.html",
  "oil-change-colorado-springs.html",
  "alignment-colorado-springs.html",
  "brake-repair-colorado-springs.html",
  "contact.html",
  "pricing.html",
  "coupons.html",
  "toolbox.html",
  "vin-validator.html",
  "whats-due.html",
  "recall-checker.html",
  "warning-lights.html",
  "espanol.html",
  "blog/clicking-when-you-turn-bad-cv-axle.html",
  "vehicles/chevrolet-colorado-springs.html",
  "diesel/index.html",
  "auto-repair-monument-co.html",
  "404.html",
  "sample-inspection.html",
  "jump-start-a-car.html",
];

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

function builtPages() {
  return walk(siteDir)
    .filter((file) => file.endsWith(".html"))
    .filter((file) => !isRedirect(fs.readFileSync(file, "utf8")))
    .map(relSite)
    .sort();
}

function isShared(file) {
  return (
    file === "_config.yml" ||
    file.startsWith("css/") ||
    file.startsWith("js/") ||
    file.startsWith("_includes/") ||
    file.startsWith("_data/") ||
    file.startsWith("_layouts/") ||
    file.startsWith("fonts/")
  );
}

function changedFiles() {
  if (!base) return [];
  const diff = spawnSync("git", ["diff", "--name-only", `${base}...HEAD`], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (diff.status !== 0) {
    console.error(diff.stderr || "git diff failed");
    process.exit(diff.status || 1);
  }
  return diff.stdout.split("\n").map((line) => line.trim()).filter(Boolean);
}

function htmlFromChange(file) {
  if (!file.endsWith(".html")) return "";
  if (file.startsWith("_includes/") || file.startsWith("_layouts/")) return "";
  return file.replace(/^\.\//, "");
}

const allPages = builtPages();
const existing = new Set(allPages);
let selected = allPages;
let reason = "full";

if (scope === "pr") {
  const changed = changedFiles();
  const shared = changed.filter(isShared);
  const chosen = new Set(REPRESENTATIVE.filter((rel) => existing.has(rel)));
  if (shared.length) {
    reason = `representative (shared: ${shared.slice(0, 8).join(", ")}${shared.length > 8 ? ", …" : ""})`;
  } else {
    reason = "changed pages + representative templates";
    for (const file of changed) {
      const rel = htmlFromChange(file);
      if (rel && existing.has(rel)) chosen.add(rel);
    }
  }
  selected = [...chosen].sort();
}

const body = selected.join("\n") + (selected.length ? "\n" : "");
if (outFile) fs.writeFileSync(outFile, body);
else process.stdout.write(body);
console.error(`QA browser pages: ${selected.length} (${reason})`);
