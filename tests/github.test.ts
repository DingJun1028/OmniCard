import { describe, expect, it } from "vitest";
import { formatGitHubAnnotation, formatGitHubError, renderGitHubSummary } from "../src/index.js";

describe("github annotations", () => {
  it("formats an error annotation with file/line/column", () => {
    expect(formatGitHubError("boom", { file: "src/a.ts", line: 5, column: 3 })).toBe(
      "::error file=src/a.ts,line=5,col=3::boom"
    );
  });

  it("escapes data and property characters", () => {
    expect(formatGitHubAnnotation("error", "100%\nline2")).toBe("::error 100%25%0Aline2");
    expect(formatGitHubError("x", { file: "a,b:c.ts" })).toBe("::error file=a%2Cb%3Ac.ts::x");
  });

  it("omits properties when no location is given", () => {
    expect(formatGitHubAnnotation("notice", "hello")).toBe("::notice hello");
  });
});

describe("renderGitHubSummary", () => {
  it("renders pass/fail/skip entries with details and diff blocks", () => {
    const summary = renderGitHubSummary([
      { name: "Gate IDs", status: "pass" },
      { name: "Choice Tree", status: "fail", detail: "cycle detected" },
      { name: "Git Compat", status: "skip" },
      { name: "Diff", status: "fail", diff: "@@ -1 +1 @@\n-a\n+b\n" }
    ]);
    expect(summary).toContain("✅ **Gate IDs** — PASS");
    expect(summary).toContain("❌ **Choice Tree** — FAIL");
    expect(summary).toContain("⏭️ **Git Compat** — SKIP");
    expect(summary).toContain("<details>");
    expect(summary).toContain("```diff");
    expect(summary).toMatchSnapshot();
  });
});
