#!/usr/bin/env node
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nhtsa = require(path.join(ROOT, "js/nhtsa-request.js"));

let passed = 0;
function test(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log("ok  " + name);
    });
}

function hangingFetch(signal) {
  return new Promise((_, reject) => {
    if (signal) {
      signal.addEventListener("abort", () => {
        const err = new Error("aborted");
        err.name = "AbortError";
        reject(err);
      });
    }
  });
}

await test("timeout AbortError is reported as TimeoutError", async () => {
  await assert.rejects(
    () => nhtsa.fetchJson("https://example.test/recalls", {
      timeoutMs: 20,
      fetch: (_url, opts) => hangingFetch(opts.signal)
    }),
    (err) => err && err.name === "TimeoutError"
  );
});

await test("intentional abort stays AbortError", async () => {
  const ctrl = new AbortController();
  const pending = nhtsa.fetchJson("https://example.test/recalls", {
    timeoutMs: 500,
    controller: ctrl,
    fetch: (_url, opts) => hangingFetch(opts.signal)
  });
  ctrl.abort();
  await assert.rejects(() => pending, (err) => err && err.name === "AbortError");
});

await test("What's Due and Recall Checker treat timeout separately from cancel", async () => {
  const due = await import("node:fs").then((fs) => fs.readFileSync(path.join(ROOT, "js/whats-due.js"), "utf8"));
  const recall = await import("node:fs").then((fs) => fs.readFileSync(path.join(ROOT, "js/recall-checker.js"), "utf8"));
  assert.match(due, /TimeoutError/);
  assert.match(recall, /TimeoutError/);
  assert.match(due, /isIntentionalAbort/);
  assert.match(recall, /isIntentionalAbort/);
  assert.equal(nhtsa.isTimeout({ name: "TimeoutError", message: "timeout" }), true);
  assert.equal(nhtsa.isIntentionalAbort({ name: "AbortError" }), true);
  assert.equal(nhtsa.isIntentionalAbort({ name: "TimeoutError" }), false);
});

console.log(passed + " tests passed");
