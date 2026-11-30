import { appendFileSync } from "node:fs";
import type { ValidationError } from "../errors/validation-error.js";
import { formatGitHubAnnotations } from "./annotation.js";

export type GitHubCheckStatus = "pass" | "fail" | "skip";

export interface GitHubSummaryEntry {
  name: string;
  status: GitHubCheckStatus;
  message?: string;
  diff?: string;
  errors?: ValidationError[];
}

const STATUS_LABEL: Record<GitHubCheckStatus, string> = {
  pass: "✅ PASS",
  fail: "❌ FAIL",
  skip: "⏭️ SKIP"
};

export function renderGitHubSummary(entries: readonly GitHubSummaryEntry[]): string {
  const counts: Record<GitHubCheckStatus, number> = { pass: 0, fail: 0, skip: 0 };
  for (const entry of entries) {
    counts[entry.status]++;
  }

  const lines: string[] = ["## Choice Gate Report", ""];
  for (const entry of entries) {
    lines.push(`- ${STATUS_LABEL[entry.status]} ${entry.name}`);
  }
  lines.push(
    "",
    `**${counts.pass} passed, ${counts.fail} failed, ${counts.skip} skipped**`,
    ""
  );

  for (const entry of entries) {
    if (entry.status === "pass") {
      continue;
    }
    lines.push("<details>", `<summary>${STATUS_LABEL[entry.status]} ${entry.name}</summary>`, "");
    if (entry.message !== undefined) {
      lines.push(entry.message, "");
    }
    if (entry.errors !== undefined && entry.errors.length > 0) {
      for (const annotation of formatGitHubAnnotations(entry.errors)) {
        lines.push(annotation);
      }
      lines.push("");
    }
    if (entry.diff !== undefined && entry.diff.length > 0) {
      lines.push("```diff", entry.diff.replace(/\n$/, ""), "```", "");
    }
    lines.push("</details>", "");
  }

  return lines.join("\n");
}

export function appendGitHubSummary(entries: readonly GitHubSummaryEntry[]): void {
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (file === undefined || file === "") {
    return;
  }
  appendFileSync(file, renderGitHubSummary(entries) + "\n");
}
