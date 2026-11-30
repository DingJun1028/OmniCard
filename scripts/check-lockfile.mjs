import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const allowedRegistries = ["https://registry.npmjs.org/"];

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

const pkg = readJson(join(root, "package.json"));
const lock = readJson(join(root, "package-lock.json"));

const problems = [];

if (lock.name !== pkg.name) {
  problems.push(`lockfile name mismatch: "${lock.name}" !== "${pkg.name}"`);
}
if (lock.version !== pkg.version) {
  problems.push(`lockfile version mismatch: "${lock.version}" !== "${pkg.version}"`);
}
if (typeof lock.lockfileVersion !== "number" || lock.lockfileVersion < 3) {
  problems.push(`unsupported lockfileVersion: ${String(lock.lockfileVersion)}`);
}

const packages = lock.packages ?? {};

for (const [path, entry] of Object.entries(packages)) {
  if (path === "" || typeof entry !== "object" || entry === null) {
    continue;
  }
  const resolved = entry.resolved;
  if (typeof resolved === "string") {
    const allowed = allowedRegistries.some((registry) => resolved.startsWith(registry));
    if (!allowed) {
      problems.push(`package "${path}" resolved from a disallowed registry: ${resolved}`);
    }
  }
}

const productionDependencies = Object.keys(pkg.dependencies ?? {});
for (const name of productionDependencies) {
  const entry = packages[`node_modules/${name}`];
  if (entry === undefined) {
    problems.push(`production dependency "${name}" is missing from package-lock.json`);
    continue;
  }
  if (typeof entry.integrity !== "string" || !entry.integrity.startsWith("sha512-")) {
    problems.push(`production dependency "${name}" is missing a sha512 integrity hash`);
  }
  const resolved = entry.resolved;
  if (typeof resolved === "string") {
    const allowed = allowedRegistries.some((registry) => resolved.startsWith(registry));
    if (!allowed) {
      problems.push(`production dependency "${name}" resolved from a disallowed registry: ${resolved}`);
    }
  }
}

if (problems.length > 0) {
  console.error("check-lockfile: FAILED");
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  process.exit(1);
}

console.log(
  `check-lockfile: OK (${productionDependencies.length} production dependencies verified, ` +
    `allowed registries: ${allowedRegistries.join(", ")})`
);
