#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";

const ALLOWED_AUTH_TOKEN_PATTERNS = [
  /^_authToken=\$\{NPM_TOKEN\}$/,
  /^_authToken="\$\{NPM_TOKEN\}"$/,
  /^_authToken='\$\{NPM_TOKEN\}'$/,
  /^\/\/registry\.npmjs\.org\/:_authToken=\$\{NPM_TOKEN\}$/,
  /^\/\/registry\.npmjs\.org\/:_authToken="\$\{NPM_TOKEN\}"$/,
  /^\/\/registry\.npmjs\.org\/:_authToken='\$\{NPM_TOKEN\}'$/
];

const npmrcPath = new URL("../.npmrc", import.meta.url);
if (!existsSync(npmrcPath)) {
  console.log("No .npmrc present; nothing to validate.");
  process.exit(0);
}

const lines = readFileSync(npmrcPath, "utf8")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line.length > 0 && !line.startsWith("#") && !line.startsWith(";"));

const failures = [];
for (const line of lines) {
  if (line.includes("_authToken=")) {
    const allowed = ALLOWED_AUTH_TOKEN_PATTERNS.some((pattern) => pattern.test(line));
    if (!allowed) {
      failures.push(`hardcoded or malformed _authToken entry (use _authToken=\${NPM_TOKEN})`);
    }
  }
}

if (failures.length > 0) {
  console.error(".npmrc validation failed:");
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}
console.log(".npmrc OK: only environment-variable auth tokens allowed.");
