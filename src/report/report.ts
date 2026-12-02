import { ValidationError } from "../errors/validation-error.js";
import { renderGitHubSummary } from "../github/summary.js";
import type { SummaryEntry, SummaryStatus } from "../github/summary.js";

export interface GateReportResult {
  name: string;
  status: SummaryStatus;
  errors?: readonly ValidationError[];
  detail?: string;
  diff?: string;
}

export interface GateReport {
  results: GateReportResult[];
  pass: number;
  fail: number;
  skip: number;
}

export function createGateReport(results: readonly GateReportResult[]): GateReport {
  let pass = 0;
  let fail = 0;
  let skip = 0;
  for (const result of results) {
    if (result.status === "pass") {
      pass += 1;
    } else if (result.status === "fail") {
      fail += 1;
    } else {
      skip += 1;
    }
  }
  return { results: [...results], pass, fail, skip };
}

export function reportResultFromErrors(name: string, errors: readonly ValidationError[]): GateReportResult {
  if (errors.length === 0) {
    return { name, status: "pass" };
  }
  const detail = errors
    .map((error) => `- \`${error.code}\` ${error.title}: ${error.message}`)
    .join("\n");
  return { name, status: "fail", errors, detail };
}

export function renderGateReport(report: GateReport, title?: string): string {
  const entries: SummaryEntry[] = report.results.map((result) => {
    const entry: SummaryEntry = { name: result.name, status: result.status };
    if (result.detail !== undefined) {
      entry.detail = result.detail;
    }
    if (result.diff !== undefined) {
      entry.diff = result.diff;
    }
    return entry;
  });
  return renderGitHubSummary(entries, title);
}
