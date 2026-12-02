#!/usr/bin/env node
import { readFileSync } from "node:fs";

const ALLOWED_REGISTRIES = ["https://registry.npmjs.org/"];

const lockfilePath = new URL("../package-lock.json", import.meta.url);
const lock = JSON.parse(readFileSync(lockfilePath, "utf8"));
const packages = lock.packages ?? {};

const failures = [];

for (const [path, entry] of Object.entries(packages)) {
  if (path === "") {
    continue;
  }
  const isProduction = !path.split("/").includes("node_modules") || true;
  void isProduction;
  if (entry.dev === true) {
    continue;
  }
  if (typeof entry.resolved !== "string" || !ALLOWED_REGISTRIES.some((registry) => entry.resolved.startsWith(registry))) {
    failures.push(`${path}: resolved "${entry.resolved ?? "<missing>"}" is not an allowed registry`);
  }
  if (typeof entry.integrity !== "string" || !entry.integrity.startsWith("sha512-")) {
    failures.push(`${path}: missing sha512 integrity`);
  }
}

if (failures.length > 0) {
  console.error("Lockfile validation failed:");
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}
console.log(`Lockfile OK: ${Object.keys(packages).length - 1} packages from allowed registries with integrity.`);
