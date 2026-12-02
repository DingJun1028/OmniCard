import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Type } from "@sinclair/typebox";
import type { Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import jsonSourceMap from "json-source-map";
import { ValidationError } from "../../src/errors/validation-error.js";
import type { ValidationErrorLocation } from "../../src/errors/validation-error.js";

export const DiffFixtureSchema = Type.Object(
  {
    name: Type.String({ minLength: 1 }),
    gitCompatible: Type.Boolean(),
    contextLines: Type.Integer({ minimum: 0, maximum: 20 })
  },
  { additionalProperties: false }
);

export type DiffFixtureMeta = Static<typeof DiffFixtureSchema>;

export interface LoadedDiffFixture extends DiffFixtureMeta {
  dir: string;
  before: string;
  after: string;
}

export const FIXTURES_ROOT = join(import.meta.dirname, "..", "fixtures");

export function listFixtureDirs(root: string = FIXTURES_ROOT): string[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(root, entry.name))
    .sort();
}

function toValidationError(fixturePath: string, pointer: string, message: string): ValidationError {
  const raw = readFileSync(fixturePath, "utf8");
  const map = jsonSourceMap.parse(raw);
  const entry = map.pointers[pointer];
  const position = entry?.value ?? entry?.key;
  const location: ValidationErrorLocation = { file: fixturePath, path: pointer };
  if (position !== undefined) {
    location.line = position.line + 1;
    location.column = position.column + 1;
  }
  return new ValidationError({
    code: "INVALID_DIFF_FIXTURE",
    title: "Invalid diff fixture",
    message,
    details: { pointer },
    location
  });
}

export function loadDiffFixture(dir: string): LoadedDiffFixture {
  const fixturePath = join(dir, "fixture.json");
  const raw = readFileSync(fixturePath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  const errors = [...Value.Errors(DiffFixtureSchema, parsed)];
  if (errors.length > 0) {
    const first = errors[0];
    const pointer = first?.path ?? "/";
    throw toValidationError(fixturePath, pointer, first?.message ?? "Fixture schema validation failed.");
  }
  const meta = parsed as DiffFixtureMeta;
  return {
    ...meta,
    dir,
    before: readFileSync(join(dir, "before.txt"), "utf8"),
    after: readFileSync(join(dir, "after.txt"), "utf8")
  };
}
