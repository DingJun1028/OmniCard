import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Value } from "@sinclair/typebox/value";
import { ValidationError, ValidationErrorCode } from "../../src/errors/validation-error.js";
import {
  DiffFixtureSchema,
  type DiffFixture,
  typeboxErrorsToValidationErrors
} from "../../src/report/diff-fixture.js";
import { parseJsonWithSourceMap } from "../../src/report/source-map.js";

export interface LoadedFixture {
  dirName: string;
  dir: string;
  fixture: DiffFixture;
  before: string;
  after: string;
}

const fixturesRoot = fileURLToPath(new URL("../fixtures", import.meta.url));

export function listFixtureDirs(): string[] {
  return readdirSync(fixturesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function loadFixture(dirName: string): LoadedFixture {
  const dir = join(fixturesRoot, dirName);
  const fixturePath = join(dir, "fixture.json");
  const text = readFileSync(fixturePath, "utf8");
  const sourceMap = parseJsonWithSourceMap(text);

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new ValidationError({
      code: ValidationErrorCode.FixtureInvalid,
      title: "Unreadable Diff Fixture",
      message: `fixture.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      details: { file: fixturePath }
    });
  }

  const errors = [...Value.Errors(DiffFixtureSchema, data)];
  if (errors.length > 0) {
    const converted = typeboxErrorsToValidationErrors(errors, sourceMap, fixturePath);
    const first = converted[0];
    throw new ValidationError({
      code: ValidationErrorCode.FixtureSchemaInvalid,
      title: "Invalid Diff Fixture",
      message: `${errors.length} schema error(s) in ${fixturePath}: ${converted
        .map((error) => error.message)
        .join("; ")}`,
      details: {
        file: fixturePath,
        errors: converted.map((error) => ({
          message: error.message,
          location: error.location
        }))
      },
      ...(first?.location !== undefined ? { location: first.location } : {})
    });
  }

  const fixture = data as DiffFixture;
  return {
    dirName,
    dir,
    fixture,
    before: readFileSync(join(dir, "before.txt"), "utf8"),
    after: readFileSync(join(dir, "after.txt"), "utf8")
  };
}
