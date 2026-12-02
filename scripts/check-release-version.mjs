#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import semver from "semver";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const version = packageJson.version;

if (!semver.valid(version)) {
  console.error(`package.json version "${version}" is not valid semver.`);
  process.exit(1);
}

let tags = [];
try {
  const out = execFileSync("git", ["tag", "--list", "v*"], { encoding: "utf8" });
  tags = out.split("\n").map((t) => t.trim()).filter(Boolean);
} catch {
  console.log("No git tags found; skipping tag comparison.");
  process.exit(0);
}

const tagVersions = tags
  .map((tag) => tag.slice(1))
  .filter((v) => semver.valid(v))
  .sort(semver.rcompare);

const latestTag = tagVersions[0];
if (latestTag === undefined) {
  console.log("No semver git tags found; skipping tag comparison.");
  process.exit(0);
}

if (semver.neq(version, latestTag)) {
  console.error(`Version mismatch: package.json is ${version} but latest git tag is v${latestTag}.`);
  process.exit(1);
}
console.log(`Version OK: package.json ${version} matches git tag v${latestTag}.`);
