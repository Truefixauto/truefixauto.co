#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logic = require(path.join(ROOT, "js/whats-due-logic.js"));

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log("ok  " + name);
}

const NOW = new Date("2026-12-26T12:00:00");

test("blank mileage is unknown, not zero", () => {
  const blank = logic.parseMileage("", { allowBlank: true, label: "last oil change mileage" });
  assert.equal(blank.ok, true);
  assert.equal(blank.blank, true);
  assert.equal(blank.value, null);
  assert.equal(logic.historyMiles({ oilMi: "" }, "oilMi"), null);
  assert.equal(logic.historyMiles({ oilMi: "0" }, "oilMi"), 0);
});

test("zero current mileage is allowed and distinct from blank", () => {
  const zero = logic.parseMileage("0");
  assert.equal(zero.ok, true);
  assert.equal(zero.value, 0);
  const blank = logic.parseMileage("");
  assert.equal(blank.ok, false);
  assert.match(blank.error, /current mileage/i);
});

test("rejects negative and non-numeric mileage", () => {
  const neg = logic.parseMileage("-12");
  assert.equal(neg.ok, false);
  assert.match(neg.error, /negative/i);
  const words = logic.parseMileage("sixty thousand");
  assert.equal(words.ok, false);
  assert.match(words.error, /whole number/i);
});

test("last-service mileage cannot exceed current mileage", () => {
  const result = logic.validateHistory({ oilMi: "72000" }, 60000, NOW);
  assert.equal(result.ok, false);
  assert.match(result.errors[0].error, /cannot be higher than the vehicle's current mileage/i);
});

test("future maintenance dates are rejected", () => {
  const result = logic.validateHistory({ oilDate: "2027-01-15" }, 60000, NOW);
  assert.equal(result.ok, false);
  assert.match(result.errors[0].error, /future/i);
});

test("partial history keeps blank fields unknown", () => {
  const checked = logic.validateHistory({ oilMi: "54000", oilDate: "2026-06-01" }, 60000, NOW);
  assert.equal(checked.ok, true);
  assert.equal(checked.history.oilMi, "54000");
  assert.equal(checked.history.brakeMi, "");
  assert.equal(logic.historyMiles(checked.history, "brakeMi"), null);

  const oil = logic.applyHistory(
    { id: "oil", kind: "mile", interval: 5000, next: 60000, status: "now", timeMonths: 12 },
    60000,
    checked.history,
    false,
    NOW
  );
  assert.equal(oil.next, 59000);
  assert.equal(oil.unknownHistory, false);

  const brakes = logic.applyHistory(
    { id: "brakeFluid", kind: "mile", interval: 30000, next: 60000, status: "now", timeMonths: 36 },
    60000,
    checked.history,
    false,
    NOW
  );
  assert.equal(brakes.next, 60000);
  assert.equal(brakes.unknownHistory, true);
});

test("time-only due is explained as time", () => {
  const item = logic.applyHistory(
    { id: "oil", kind: "mile", interval: 5000, next: 70000, status: "ok", timeMonths: 12 },
    60000,
    { oilMi: "58000", oilDate: "2025-10-01" },
    false,
    NOW
  );
  assert.equal(item.status, "now");
  assert.equal(item.timeDue, true);
  assert.equal(item.mileageDue, false);
  assert.equal(logic.dueReason(item), "time");
  assert.equal(logic.dueReasonText(item), "Due because of time");
});

test("mileage-only due is explained as mileage", () => {
  const item = logic.applyHistory(
    { id: "oil", kind: "mile", interval: 5000, next: 60000, status: "now", timeMonths: 12 },
    60000,
    { oilMi: "55000", oilDate: "2026-11-01" },
    false,
    NOW
  );
  assert.equal(item.status, "now");
  assert.equal(logic.dueReason(item), "mileage");
  assert.equal(logic.dueReasonText(item), "Due because of mileage");
});

test("both time and mileage due are explained together", () => {
  const item = logic.applyHistory(
    { id: "oil", kind: "mile", interval: 5000, next: 60000, status: "now", timeMonths: 12 },
    60000,
    { oilMi: "54000", oilDate: "2025-01-01" },
    false,
    NOW
  );
  assert.equal(item.status, "now");
  assert.equal(item.timeDue, true);
  assert.equal(logic.dueReason(item), "both");
  assert.equal(logic.dueReasonText(item), "Due because of mileage and time");
});

test("tire rotation is routine maintenance", () => {
  const item = logic.classifyItem({ id: "rotate", action: "replace", name: "Tire rotation" });
  assert.equal(item.action, "routine");
  assert.equal(logic.actionLabel(item), "Routine maintenance");
});

test("elapsed months use complete calendar dates", () => {
  assert.equal(logic.monthsSince("2025-12-27", new Date("2026-12-26T12:00:00")), 11);
  assert.equal(logic.monthsSince("2025-12-27", new Date("2026-12-27T12:00:00")), 12);
  assert.equal(logic.monthsSince("2025-12-26", new Date("2026-12-26T12:00:00")), 12);
});

test("leap-year and end-of-month anniversaries use complete dates", () => {
  assert.equal(logic.monthsSince("2024-02-29", new Date("2025-02-28T12:00:00")), 12);
  assert.equal(logic.monthsSince("2024-02-29", new Date("2025-02-27T12:00:00")), 11);
  assert.equal(logic.monthsSince("2025-01-31", new Date("2025-02-28T12:00:00")), 1);
  assert.equal(logic.monthsSince("2025-01-31", new Date("2025-02-27T12:00:00")), 0);
  assert.equal(logic.monthsSince("2024-01-31", new Date("2024-02-29T12:00:00")), 1);
});

test("rejected last-service mileage is not applied to the next interval", () => {
  const checked = logic.validateHistory({ oilMi: "70000" }, 60000, NOW);
  assert.equal(checked.ok, false);
  const oil = logic.applyHistory(
    { id: "oil", kind: "mile", interval: 6000, next: 60000, status: "now", timeMonths: 12 },
    60000,
    { oilMi: "70000" },
    false,
    NOW
  );
  assert.notEqual(oil.next, 76000);
  assert.equal(oil.historyNote, undefined);
});

test("clearing history returns empty unknown fields", () => {
  const empty = logic.emptyHistory();
  assert.equal(logic.historyHasAny(empty), false);
  assert.equal(logic.historyHasAny({ oilMi: "12000" }), true);
  Object.values(empty).forEach((value) => assert.equal(value, ""));
});

const makes = spawnSync(process.execPath, [path.join(ROOT, "scripts/whats-due-makes.test.mjs")], { encoding: "utf8" });
process.stdout.write(makes.stdout || "");
process.stderr.write(makes.stderr || "");
assert.equal(makes.status, 0);

console.log(passed + " tests passed");
