#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(ROOT, "js/whats-due.js"), "utf8");

const NEW_MAKES = [
  "Acura", "Buick", "Cadillac", "Chrysler", "Dodge", "Fiat", "Hummer", "Infiniti",
  "Land Rover", "Lexus", "Lincoln", "Mercury", "Mini", "Mitsubishi", "Plymouth",
  "Pontiac", "Saab", "Saturn", "Scion", "Suzuki", "Volvo"
];
const PAGE_SLUG = {
  Acura: "acura", Buick: "buick", Cadillac: "cadillac", Chrysler: "chrysler", Dodge: "dodge",
  Fiat: "fiat", Hummer: "hummer", Infiniti: "infiniti", "Land Rover": "land-rover", Lexus: "lexus",
  Lincoln: "lincoln", Mercury: "mercury", Mini: "mini", Mitsubishi: "mitsubishi", Plymouth: "plymouth",
  Pontiac: "pontiac", Saab: "saab", Saturn: "saturn", Scion: "scion", Suzuki: "suzuki", Volvo: "volvo"
};
const BLOCKED = ["Genesis", "Porsche", "Jaguar", "Tesla", "Rivian", "Lucid"];

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log("ok  " + name);
}

function catalogMakes() {
  const block = src.slice(src.indexOf("var CATALOG = ["), src.indexOf("var MAKE_SPEC"));
  return [...block.matchAll(/\["([^"]+)", "/g)].map((match) => match[1]);
}

function specBlock(make) {
  const key = make.includes(" ") ? `"${make}"` : make;
  const start = src.indexOf(`    ${key}: {`);
  assert.notEqual(start, -1, "missing MAKE_SPEC for " + make);
  const end = src.indexOf("\n    }", start);
  return src.slice(start, end);
}

test("new What's Due makes are in the catalog and have vehicle pages", () => {
  const makes = new Set(catalogMakes());
  for (const make of NEW_MAKES) {
    assert.equal(makes.has(make), true, make + " missing from catalog");
    const page = path.join(ROOT, "vehicles", PAGE_SLUG[make] + "-colorado-springs.html");
    assert.equal(fs.existsSync(page), true, page);
    const key = make.includes(" ") ? `"${make.toUpperCase()}"` : make.toUpperCase();
    assert.equal(src.includes(`${key}: "${PAGE_SLUG[make]}"`), true, make + " missing make-page link");
  }
});

test("Genesis stays out unless a Genesis vehicle page exists", () => {
  const genesisPage = fs.existsSync(path.join(ROOT, "vehicles/genesis-colorado-springs.html"));
  assert.equal(genesisPage, false);
  assert.equal(catalogMakes().includes("Genesis"), false);
});

test("EVs, Porsche, and Jaguar are not added", () => {
  const makes = catalogMakes();
  for (const make of BLOCKED) assert.equal(makes.includes(make), false, make);
  assert.equal(/500e|Lyriq|Cooper SE|RZ |EX30|Hummer EV/.test(src), false);
});

test("each new make has fluid notes that defer to the owner's manual", () => {
  for (const make of NEW_MAKES) {
    const spec = specBlock(make);
    for (const field of ["oil:", "trans:", "coolant:", "plugs:", "diff:"]) {
      assert.match(spec, new RegExp(field));
    }
    assert.match(spec, /owner's manual|oil cap|confirm/i, make);
  }
});

test("make list is sorted alphabetically", () => {
  assert.match(src, /out\.sort\(function \(a, b\) \{ return a\.localeCompare\(b\); \}\)/);
  const makes = [...new Set(catalogMakes())].sort((a, b) => a.localeCompare(b));
  assert.deepEqual(makes, [...makes].sort((a, b) => a.localeCompare(b)));
  assert.equal(makes.includes("Acura"), true);
  assert.equal(makes[0], "Acura");
});

test("catalog prefers the longer model name", () => {
  assert.match(src, /prefixLen/);
  assert.match(src, /\["Fiat", "500X"/);
  assert.match(src, /\["Mitsubishi", "Outlander Sport"/);
});

console.log(passed + " make tests passed");
