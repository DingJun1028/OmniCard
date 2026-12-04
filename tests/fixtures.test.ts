import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createContextDiff, ValidationError } from "../src/index.js";
import { listFixtureDirs, loadDiffFixture } from "./helpers/fixtures.js";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("diff fixtures", () => {
  const dirs = listFixtureDirs();

  it("discovers fixture directories", () => {
    expect(dirs.length).toBeGreaterThanOrEqual(3);
  });

  for (const dir of dirs) {
    it(`loads and snapshots "${basename(dir)}"`, () => {
      const fixture = loadDiffFixture(dir);
      expect(fixture.name).toBeTruthy();
      const diff = createContextDiff(fixture.before, fixture.after, {
        contextLines: fixture.contextLines,
        beforePath: "before.txt",
        afterPath: "after.txt"
      });
      expect(diff).toMatchSnapshot();
    });
  }

  it("converts schema errors into ValidationError with JSON source location", () => {
    const dir = mkdtempSync(join(tmpdir(), "choice-gate-fixture-"));
    tempDirs.push(dir);
    writeFileSync(
      join(dir, "fixture.json"),
      JSON.stringify({ name: "Bad", gitCompatible: "yes", contextLines: 3, extra: 1 }, null, 2)
    );
    writeFileSync(join(dir, "before.txt"), "a\n");
    writeFileSync(join(dir, "after.txt"), "b\n");
    expect(() => loadDiffFixture(dir)).toThrow(ValidationError);
    try {
      loadDiffFixture(dir);
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      const validationError = error as ValidationError;
      expect(validationError.code).toBe("INVALID_DIFF_FIXTURE");
      expect(validationError.location?.line).toBeGreaterThan(0);
      expect(validationError.location?.column).toBeGreaterThan(0);
      expect(validationError.location?.path).toMatch(/^\//);
    }
  });
});
