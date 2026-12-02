import { describe, expect, it } from "vitest";
import { createContextDiff } from "../src/index.js";
import { gitAvailable, gitDiffNoIndex } from "./helpers/git.js";
import { listFixtureDirs, loadDiffFixture } from "./helpers/fixtures.js";

describe("createContextDiff", () => {
  it("returns empty string when inputs are identical", () => {
    expect(createContextDiff("a\nb\n", "a\nb\n")).toBe("");
  });

  it("produces a git-style hunk header", () => {
    const diff = createContextDiff("a\nb\nc\n", "a\nB\nc\n", { beforePath: "before.txt", afterPath: "after.txt" });
    expect(diff).toContain("diff --git a/before.txt b/after.txt");
    expect(diff).toContain("--- a/before.txt");
    expect(diff).toContain("+++ b/after.txt");
    expect(diff).toContain("@@ -1,3 +1,3 @@");
    expect(diff).toContain("-b");
    expect(diff).toContain("+B");
  });

  it("handles trailing newline markers", () => {
    const diff = createContextDiff("no newline", "no newline!");
    expect(diff).toContain("\\ No newline at end of file");
  });
});

describe("git compatibility", () => {
  const fixtures = listFixtureDirs().map((dir) => loadDiffFixture(dir));

  for (const fixture of fixtures) {
    it.skipIf(fixture.gitCompatible && !gitAvailable())(
      `matches git diff --no-index for "${fixture.name}"`,
      () => {
        const expected = gitDiffNoIndex(fixture.dir, "before.txt", "after.txt");
        const actual = createContextDiff(fixture.before, fixture.after, {
          contextLines: fixture.contextLines,
          beforePath: "before.txt",
          afterPath: "after.txt"
        });
        expect(actual).toBe(expected);
      }
    );
  }
});
