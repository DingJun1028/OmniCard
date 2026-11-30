import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import semver from "semver";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

let tags = [];
try {
  const out = execFileSync("git", ["tag", "--list"], { cwd: root, encoding: "utf8" });
  tags = out.split("\n").map((tag) => tag.trim()).filter((tag) => tag.length > 0);
} catch {
  console.log("check-release-version: SKIP (git is not available or this is not a git repository)");
  process.exit(0);
}

const versionTags = tags
  .map((tag) => ({ tag, version: semver.clean(tag) }))
  .filter((entry) => entry.version !== null)
  .sort((a, b) => semver.rcompare(a.version, b.version));

if (versionTags.length === 0) {
  console.log("check-release-version: SKIP (no version tags found)");
  process.exit(0);
}

const latest = versionTags[0];
if (!semver.eq(pkg.version, latest.version)) {
  console.error(
    `check-release-version: FAILED — package.json version "${pkg.version}" does not match ` +
      `the latest git tag "${latest.tag}" (${latest.version})`
  );
  process.exit(1);
}

console.log(`check-release-version: OK (package.json ${pkg.version} === tag ${latest.tag})`);
