import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const npmrcPath = join(root, ".npmrc");

const problems = [];

if (!existsSync(npmrcPath)) {
  console.log("check-npmrc: OK (no project .npmrc present)");
  process.exit(0);
}

const content = readFileSync(npmrcPath, "utf8");

const allowedAuthValue = /^(?:\$\{NPM_TOKEN\}|"\$\{NPM_TOKEN\}"|'\$\{NPM_TOKEN\}')$/;
const authLine = /^(?:\/\/[^/]+\/)?(?::)?_authToken\s*=\s*(.*)$/;
const literalToken = /npm_[A-Za-z0-9]{16,}/;

content.split(/\r?\n/).forEach((line, index) => {
  const trimmed = line.trim();
  if (trimmed === "" || trimmed.startsWith("#") || trimmed.startsWith(";")) {
    return;
  }
  const lineNumber = index + 1;
  const literal = literalToken.exec(trimmed);
  if (literal !== null) {
    problems.push(`line ${lineNumber}: literal npm token detected (tokens must come from \${NPM_TOKEN})`);
  }
  const auth = authLine.exec(trimmed);
  if (auth !== null) {
    const value = auth[1]?.trim() ?? "";
    if (!allowedAuthValue.test(value)) {
      problems.push(
        `line ${lineNumber}: _authToken must be exactly \${NPM_TOKEN} (optionally wrapped in quotes), ` +
          `e.g. _authToken=\${NPM_TOKEN} or //registry.npmjs.org/:_authToken=\${NPM_TOKEN}`
      );
    }
  }
});

if (problems.length > 0) {
  console.error("check-npmrc: FAILED");
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  process.exit(1);
}

console.log("check-npmrc: OK (.npmrc only references ${NPM_TOKEN}, no literal tokens)");
