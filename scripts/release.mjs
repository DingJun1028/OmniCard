#!/usr/bin/env node
/**
 * 一鍵發布：bump package.json 版本 → commit → 打 tag → push（branch + tag）。
 *
 * 用法：
 *   npm run release -- patch|minor|major   （預設 patch）
 *   npm run release -- patch --dry-run     （只顯示不執行）
 */
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import semver from "semver";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const bump = args.find((a) => ["patch", "minor", "major"].includes(a)) ?? "patch";

const pkgPath = new URL("../package.json", import.meta.url);
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const current = pkg.version;
const next = semver.inc(current, bump);

if (next === null) {
  console.error(`Invalid version: ${current}`);
  process.exit(1);
}

const run = (cmd, cmdArgs) => {
  console.log(`$ ${cmd} ${cmdArgs.join(" ")}`);
  if (!dryRun) execFileSync(cmd, cmdArgs, { stdio: "inherit" });
};

console.log(`Release ${current} -> v${next} (${bump})${dryRun ? " [dry-run]" : ""}`);

pkg.version = next;
if (!dryRun) {
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

const branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim();
run("git", ["add", "package.json"]);
run("git", ["commit", "-m", `chore(release): v${next}`]);
run("git", ["tag", `v${next}`]);
run("git", ["push", "origin", branch]);
run("git", ["push", "origin", `v${next}`]);
console.log(`Done. Tag v${next} pushed — CI + Release + npm publish will trigger.`);
