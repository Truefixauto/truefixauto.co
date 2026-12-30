#!/usr/bin/env node
/**
 * Local proof of a site rollback: serve the current build, then serve a build
 * of origin/main from a temporary worktree, and confirm the previous pages return.
 *
 *   node scripts/deploy-rollback.test.mjs
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const currentDir = path.join(ROOT, "_site");
const worktree = "/tmp/tfa-rollback-src";
const previousDir = "/tmp/tfa-rollback-site";
const marker = "Your one-stop shop for maintenance and repair, serving everyday drivers";

function run(cmd, args, cwd = ROOT) {
  const result = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed: ${result.stderr || result.stdout}`);
  }
  return result;
}

function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      let file = path.join(dir, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function fetchText(port) {
  const res = await fetch(`http://127.0.0.1:${port}/`);
  return res.text();
}

if (!fs.existsSync(path.join(currentDir, "index.html"))) {
  run("jekyll", ["build", "--source", ROOT, "--destination", currentDir]);
}

spawnSync("git", ["worktree", "remove", "--force", worktree], { cwd: ROOT });
fs.rmSync(worktree, { recursive: true, force: true });
fs.rmSync(previousDir, { recursive: true, force: true });
run("git", ["fetch", "origin", "main"]);
run("git", ["worktree", "add", "--detach", worktree, "origin/main"]);
try {
  run("jekyll", ["build", "--source", worktree, "--destination", previousDir], worktree);
} finally {
  spawnSync("git", ["worktree", "remove", "--force", worktree], { cwd: ROOT });
}

const current = await serve(currentDir);
const previous = await serve(previousDir);
try {
  const live = await fetchText(current.address().port);
  const rolled = await fetchText(previous.address().port);
  const liveHas = live.includes(marker);
  const rolledHas = rolled.includes(marker);
  console.log(liveHas ? "ok  current build contains the new homepage copy" : "FAIL  current build missing new homepage copy");
  console.log(rolledHas ? "FAIL  previous main build still contains the new homepage copy" : "ok  rollback build restored the previous homepage copy");
  if (!liveHas || rolledHas) process.exit(1);
  console.log("ok  site rollback restored the previous deploy");
} finally {
  current.close();
  previous.close();
}
