import { describe, expect, it } from "vitest";
import { Value } from "@sinclair/typebox/value";
import { DiffFixtureSchema, typeboxErrorsToValidationErrors, validateDiffFixture } from "../src/report/diff-fixture.js";
import { parseJsonWithSourceMap, pointerToLocation } from "../src/report/source-map.js";
import { ValidationError, ValidationErrorCode } from "../src/errors/validation-error.js";
import { listFixtureDirs, loadFixture } from "./helpers/load-fixture.js";

describe("DiffFixtureSchema", () => {
  it("accepts a valid fixture object", () => {
    const fixture = validateDiffFixture({
      name: "Trailing Newline",
      gitCompatible: true,
      contextLines: 3
    });
    expect(fixture.name).toBe("Trailing Newline");
  });

  it("rejects missing fields, wrong types and extra fields", () => {
    expect(() => validateDiffFixture({ gitCompatible: true, contextLines: 3 })).toThrow(
      ValidationError
    );
    expect(() =>
      validateDiffFixture({ name: "X", gitCompatible: "yes", contextLines: 3 })
    ).toThrow(ValidationError);
    expect(() =>
      validateDiffFixture({ name: "X", gitCompatible: true, contextLines: 3, extra: 1 })
    ).toThrow(ValidationError);
    expect(() =>
      validateDiffFixture({ name: "X", gitCompatible: true, contextLines: -1 })
    ).toThrow(ValidationError);
    try {
      validateDiffFixture({ name: "", gitCompatible: true, contextLines: 3 });
    } catch (error) {
      expect((error as ValidationError).code).toBe(ValidationErrorCode.FixtureSchemaInvalid);
    }
  });
});

describe("typeboxErrorsToValidationErrors", () => {
  it("converts TypeBox errors into ValidationErrors with source locations", () => {
    const text = [
      "{",
      '  "name": "Trailing Newline",',
      '  "gitCompatible": "yes",',
      '  "contextLines": 3',
      "}"
    ].join("\n");
    const sourceMap = parseJsonWithSourceMap(text);
    const data = JSON.parse(text) as unknown;
    const errors = [...Value.Errors(DiffFixtureSchema, data)];
    expect(errors).toHaveLength(1);

    const converted = typeboxErrorsToValidationErrors(errors, sourceMap, "fixture.json");
    expect(converted).toHaveLength(1);
    const error = converted[0]!;
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.code).toBe(ValidationErrorCode.FixtureSchemaInvalid);
    expect(error.location?.file).toBe("fixture.json");
    expect(error.location?.pointer).toBe("/gitCompatible");
    expect(error.location?.line).toBe(3);
    expect(error.location?.column).toBe(20);
  });
});

describe("pointerToLocation", () => {
  it("maps a JSON pointer to a 1-based line and column", () => {
    const text = '{\n  "options": {\n    "contextLines": 3\n  }\n}';
    const sourceMap = parseJsonWithSourceMap(text);
    expect(pointerToLocation(sourceMap, "/options/contextLines")).toEqual({
      line: 3,
      column: 21
    });
    expect(pointerToLocation(sourceMap, "/missing")).toBeUndefined();
  });
});

describe("fixture loading", () => {
  it("loads every fixture with its metadata and contents", () => {
    const dirs = listFixtureDirs();
    expect(dirs.length).toBeGreaterThanOrEqual(5);
    for (const dirName of dirs) {
      const loaded = loadFixture(dirName);
      expect(loaded.fixture.name.length).toBeGreaterThan(0);
      expect(typeof loaded.fixture.gitCompatible).toBe("boolean");
      expect(Number.isInteger(loaded.fixture.contextLines)).toBe(true);
      expect(typeof loaded.before).toBe("string");
      expect(typeof loaded.after).toBe("string");
    }
  });
});
