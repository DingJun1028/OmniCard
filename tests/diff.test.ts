import { describe, expect, it } from "vitest";
import { createContextDiff } from "../src/report/context-diff.js";

describe("createContextDiff", () => {
  it("returns an empty string for identical inputs", () => {
    expect(createContextDiff("same\nlines\n", "same\nlines\n")).toBe("");
    expect(createContextDiff("", "")).toBe("");
  });

  it("produces a git-style header and hunk for a simple change", () => {
    const before = "alpha\nbravo\ncharlie\ndelta\necho\n";
    const after = "alpha\nbravo\ncharlie\nDELTA\necho\n";
    const diff = createContextDiff(before, after);
    expect(diff).toBe(
      [
        "diff --git a/before.txt b/after.txt",
        "index d9b2d36..61d12ac 100644",
        "--- a/before.txt",
        "+++ b/after.txt",
        "@@ -1,5 +1,5 @@",
        " alpha",
        " bravo",
        " charlie",
        "-delta",
        "+DELTA",
        " echo",
        ""
      ].join("\n")
    );
  });

  it("splits distant changes into multiple hunks", () => {
    const before = Array.from({ length: 20 }, (_, i) => `node${String(i + 1).padStart(2, "0")}`).join("\n") + "\n";
    const after = before.replace("node04", "node04-edited").replace("node17", "node17-edited");
    const diff = createContextDiff(before, after);
    const hunkHeaders = diff.split("\n").filter((line) => line.startsWith("@@"));
    expect(hunkHeaders).toHaveLength(2);
    expect(hunkHeaders[0]).toContain("@@ -1,7 +1,7 @@");
    expect(hunkHeaders[1]).toContain("@@ -14,7 +14,7 @@");
  });

  it("respects contextLines", () => {
    const before = "a\nb\nc\nd\ne\nf\ng\nh\n";
    const after = "a\nb\nc\nD\ne\nf\ng\nh\n";
    expect(createContextDiff(before, after, { contextLines: 0 }).split("\n").filter((l) => l.startsWith("@@"))).toEqual(["@@ -4 +4 @@ c"]);
    expect(createContextDiff(before, after, { contextLines: 1 }).split("\n").filter((l) => l.startsWith("@@"))).toEqual(["@@ -3,3 +3,3 @@ b"]);
  });

  it("emits the no-newline marker for an unterminated final line", () => {
    const diff = createContextDiff("one\ntwo\nthree\n", "ONE\ntwo\nthree");
    expect(diff).toContain("-three\n+three\n\\ No newline at end of file\n");
  });

  it("handles an empty before file", () => {
    const diff = createContextDiff("", "one\ntwo\n");
    expect(diff).toContain("@@ -0,0 +1,2 @@");
    expect(diff).toContain("+one\n+two\n");
  });

  it("handles an empty after file", () => {
    const diff = createContextDiff("one\ntwo\n", "");
    expect(diff).toContain("@@ -1,2 +0,0 @@");
  });

  it("uses custom paths in the header", () => {
    const diff = createContextDiff("a\n", "b\n", { beforePath: "old.txt", afterPath: "new.txt" });
    expect(diff).toContain("diff --git a/old.txt b/new.txt");
    expect(diff).toContain("--- a/old.txt");
    expect(diff).toContain("+++ b/new.txt");
  });

  it("matches snapshots", () => {
    expect(
      createContextDiff("alpha\nbravo\ncharlie\ndelta\necho\n", "alpha\nbravo\ncharlie\nDELTA\necho\n")
    ).toMatchSnapshot();
    expect(
      createContextDiff("one\ntwo\nthree\n", "ONE\ntwo\nthree", { contextLines: 3 })
    ).toMatchSnapshot();
  });
});
