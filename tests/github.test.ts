import { describe, expect, it } from "vitest";
import { formatGitHubAnnotations, formatGitHubErrorAnnotation } from "../src/github/annotation.js";
import { renderGitHubSummary } from "../src/github/summary.js";
import { ValidationError, ValidationErrorCode } from "../src/errors/validation-error.js";

describe("formatGitHubErrorAnnotation", () => {
  it("renders a ::error annotation with file, line, col and path", () => {
    const error = new ValidationError({
      code: ValidationErrorCode.FixtureSchemaInvalid,
      title: "Diff Fixture Schema Error",
      message: "Expected boolean",
      location: {
        file: "tests/fixtures/x/fixture.json",
        line: 3,
        column: 20,
        pointer: "/gitCompatible",
        path: "tests/fixtures/x/fixture.json"
      }
    });
    expect(formatGitHubErrorAnnotation(error)).toBe(
      "::error file=tests/fixtures/x/fixture.json,line=3,col=20,path=tests/fixtures/x/fixture.json," +
        "title=FIXTURE_SCHEMA_INVALID%3A Diff Fixture Schema Error::Expected boolean"
    );
  });

  it("escapes newlines, carriage returns and percent signs in messages", () => {
    const error = new ValidationError({
      code: "X",
      title: "T",
      message: "100%\nline2\r\nline3"
    });
    expect(formatGitHubErrorAnnotation(error)).toBe(
      "::error title=X%3A T::100%25%0Aline2%0D%0Aline3"
    );
  });

  it("maps a list of errors to annotations", () => {
    const errors = [
      new ValidationError({ code: "A", title: "a", message: "m1" }),
      new ValidationError({ code: "B", title: "b", message: "m2" })
    ];
    const annotations = formatGitHubAnnotations(errors);
    expect(annotations).toHaveLength(2);
    expect(annotations[0]).toContain("::error");
    expect(annotations[1]).toContain("::m2");
  });
});

describe("renderGitHubSummary", () => {
  it("renders PASS / FAIL / SKIP entries with details and diff blocks", () => {
    const summary = renderGitHubSummary([
      { name: "typecheck", status: "pass" },
      {
        name: "git diff compatibility",
        status: "fail",
        message: "simple-change mismatch",
        diff: "@@ -1 +1 @@\n-a\n+b\n",
        errors: [
          new ValidationError({
            code: ValidationErrorCode.FixtureSchemaInvalid,
            title: "Diff Fixture Schema Error",
            message: "Expected boolean",
            location: { file: "fixture.json", line: 3, column: 20 }
          })
        ]
      },
      { name: "git compatibility", status: "skip", message: "git not available" }
    ]);

    expect(summary).toContain("## Choice Gate Report");
    expect(summary).toContain("- ✅ PASS typecheck");
    expect(summary).toContain("- ❌ FAIL git diff compatibility");
    expect(summary).toContain("- ⏭️ SKIP git compatibility");
    expect(summary).toContain("**1 passed, 1 failed, 1 skipped**");
    expect(summary).toContain("<details>");
    expect(summary).toContain("</details>");
    expect(summary).toContain("```diff");
    expect(summary).toContain("-a");
    expect(summary).toContain("::error file=fixture.json,line=3,col=20");
  });
});
