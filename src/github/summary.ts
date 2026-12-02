export type SummaryStatus = "pass" | "fail" | "skip";

export interface SummaryEntry {
  name: string;
  status: SummaryStatus;
  detail?: string;
  diff?: string;
}

const STATUS_ICON: Record<SummaryStatus, string> = {
  pass: "✅",
  fail: "❌",
  skip: "⏭️"
};

const STATUS_LABEL: Record<SummaryStatus, string> = {
  pass: "PASS",
  fail: "FAIL",
  skip: "SKIP"
};

export function renderGitHubSummary(entries: readonly SummaryEntry[], title = "Choice Gate Report"): string {
  const lines: string[] = [];
  lines.push(`## ${STATUS_ICON.pass} ${title}`);
  lines.push("");
  const counts = { pass: 0, fail: 0, skip: 0 };
  for (const entry of entries) {
    counts[entry.status] += 1;
    lines.push(`- ${STATUS_ICON[entry.status]} **${entry.name}** — ${STATUS_LABEL[entry.status]}`);
  }
  lines.push("");
  lines.push(`**Total:** ${entries.length} | ✅ ${counts.pass} | ❌ ${counts.fail} | ⏭️ ${counts.skip}`);

  const failures = entries.filter((entry) => entry.status === "fail");
  if (failures.length > 0) {
    lines.push("");
    lines.push("<details>");
    lines.push("<summary>❌ Failure details</summary>");
    lines.push("");
    for (const entry of failures) {
      lines.push(`### ${entry.name}`);
      lines.push("");
      if (entry.detail !== undefined) {
        lines.push(entry.detail);
        lines.push("");
      }
      if (entry.diff !== undefined) {
        lines.push("```diff");
        lines.push(entry.diff.trimEnd());
        lines.push("```");
        lines.push("");
      }
    }
    lines.push("</details>");
  }
  return `${lines.join("\n")}\n`;
}
