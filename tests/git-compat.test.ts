import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { createContextDiff } from "../src/report/context-diff.js";
import { listFixtureDirs, loadFixture } from "./helpers/load-fixture.js";

const gitAvailable = spawnSync("git", ["--version"], { encoding: "utf8" }).status === 0;

for (const dirName of listFixtureDirs()) {
  const loaded = loadFixture(dirName);

  describe(`fixture: ${dirName}`, () => {
    it.skipIf(!gitAvailable || !loaded.fixture.gitCompatible)(
      "matches `git diff --no-index` output byte for byte",
      () => {
        const git = spawnSync(
          "git",
          ["diff", "--no-index", "--", "before.txt", "after.txt"],
          { cwd: loaded.dir, encoding: "utf8" }
        );
        expect(git.status === 0 || git.status === 1).toBe(true);
        const actual = createContextDiff(loaded.before, loaded.after, {
          contextLines: loaded.fixture.contextLines,
          beforePath: "before.txt",
          afterPath: "after.txt"
        });
        expect(actual).toBe(git.stdout);
      }
    );

    it("matches a snapshot of the generated diff", () => {
      const actual = createContextDiff(loaded.before, loaded.after, {
        contextLines: loaded.fixture.contextLines,
        beforePath: "before.txt",
        afterPath: "after.txt"
      });
      expect(actual).toMatchSnapshot();
    });
  });
}
