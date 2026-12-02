import { createHash } from "node:crypto";

export interface ContextDiffOptions {
  contextLines?: number;
  beforePath?: string;
  afterPath?: string;
}

interface DiffLine {
  type: "equal" | "delete" | "insert";
  line: string;
  oldIndex: number;
  newIndex: number;
}

interface Hunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  startIndex: number;
  lines: DiffLine[];
}

function splitLines(text: string): { lines: string[]; trailingNewline: boolean } {
  if (text.length === 0) {
    return { lines: [], trailingNewline: false };
  }
  const parts = text.split("\n");
  if (parts.at(-1) === "") {
    parts.pop();
    return { lines: parts, trailingNewline: true };
  }
  return { lines: parts, trailingNewline: false };
}

function lcsOps(before: string[], after: string[]): DiffLine[] {
  const n = before.length;
  const m = after.length;
  const table: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      const diag = table[i + 1]?.[j + 1] ?? 0;
      if (before[i] === after[j]) {
        table[i]![j] = diag + 1;
      } else {
        table[i]![j] = Math.max(table[i + 1]?.[j] ?? 0, table[i]?.[j + 1] ?? 0);
      }
    }
  }
  const ops: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (before[i] === after[j]) {
      ops.push({ type: "equal", line: before[i]!, oldIndex: i, newIndex: j });
      i += 1;
      j += 1;
    } else if ((table[i + 1]?.[j] ?? 0) >= (table[i]?.[j + 1] ?? 0)) {
      ops.push({ type: "delete", line: before[i]!, oldIndex: i, newIndex: -1 });
      i += 1;
    } else {
      ops.push({ type: "insert", line: after[j]!, oldIndex: -1, newIndex: j });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: "delete", line: before[i]!, oldIndex: i, newIndex: -1 });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: "insert", line: after[j]!, oldIndex: -1, newIndex: j });
    j += 1;
  }
  return ops;
}

function buildHunks(ops: DiffLine[], contextLines: number): Hunk[] {
  const changeIndices: number[] = [];
  for (let i = 0; i < ops.length; i += 1) {
    if (ops[i]!.type !== "equal") {
      changeIndices.push(i);
    }
  }
  if (changeIndices.length === 0) {
    return [];
  }

  const clusters: number[][] = [];
  let cluster: number[] = [changeIndices[0]!];
  for (let k = 1; k < changeIndices.length; k += 1) {
    const prev = changeIndices[k - 1]!;
    const cur = changeIndices[k]!;
    const gap = cur - prev - 1;
    if (gap <= 2 * contextLines) {
      cluster.push(cur);
    } else {
      clusters.push(cluster);
      cluster = [cur];
    }
  }
  clusters.push(cluster);

  const hunks: Hunk[] = [];
  for (const c of clusters) {
    const start = Math.max(0, c[0]! - contextLines);
    const end = Math.min(ops.length - 1, c[c.length - 1]! + contextLines);
    const lines = ops.slice(start, end + 1);
    let oldStart = 1;
    let newStart = 1;
    for (let i = 0; i < start; i += 1) {
      if (ops[i]!.type !== "insert") {
        oldStart += 1;
      }
      if (ops[i]!.type !== "delete") {
        newStart += 1;
      }
    }
    let oldCount = 0;
    let newCount = 0;
    for (const line of lines) {
      if (line.type !== "insert") {
        oldCount += 1;
      }
      if (line.type !== "delete") {
        newCount += 1;
      }
    }
    if (oldCount === 0) {
      oldStart -= 1;
    }
    if (newCount === 0) {
      newStart -= 1;
    }
    hunks.push({ oldStart, oldCount, newStart, newCount, startIndex: start, lines });
  }
  return hunks;
}

function formatRange(start: number, count: number): string {
  if (count === 1) {
    return String(start);
  }
  return `${start},${count}`;
}

function gitBlobHash(content: string): string {
  const header = Buffer.from(`blob ${Buffer.byteLength(content, "utf8")}\0`, "utf8");
  const body = Buffer.from(content, "utf8");
  return createHash("sha1").update(header).update(body).digest("hex").slice(0, 7);
}

export function createContextDiff(before: string, after: string, options?: ContextDiffOptions): string {
  const contextLines = options?.contextLines ?? 3;
  const beforePath = options?.beforePath ?? "before";
  const afterPath = options?.afterPath ?? "after";

  const beforeFile = splitLines(before);
  const afterFile = splitLines(after);
  const ops = lcsOps(beforeFile.lines, afterFile.lines);

  if (ops.every((op) => op.type === "equal")) {
    return "";
  }

  const hunks = buildHunks(ops, contextLines);
  const lines: string[] = [];
  lines.push(`diff --git a/${beforePath} b/${afterPath}`);
  lines.push(`index ${gitBlobHash(before)}..${gitBlobHash(after)} 100644`);
  lines.push(`--- a/${beforePath}`);
  lines.push(`+++ b/${afterPath}`);

  for (const hunk of hunks) {
    let label = "";
    for (let i = hunk.startIndex - 1; i >= 0; i -= 1) {
      const candidate = ops[i]!;
      if (candidate.type !== "insert" && /^[A-Za-z_$]/.test(candidate.line)) {
        label = ` ${candidate.line}`;
        break;
      }
    }
    lines.push(`@@ -${formatRange(hunk.oldStart, hunk.oldCount)} +${formatRange(hunk.newStart, hunk.newCount)} @@${label}`);
    for (const line of hunk.lines) {
      if (line.type === "equal") {
        lines.push(` ${line.line}`);
      } else if (line.type === "delete") {
        lines.push(`-${line.line}`);
      } else {
        lines.push(`+${line.line}`);
      }
      if (
        line.type !== "insert" &&
        line.oldIndex === beforeFile.lines.length - 1 &&
        !beforeFile.trailingNewline
      ) {
        lines.push("\\ No newline at end of file");
      }
      if (
        line.type !== "delete" &&
        line.newIndex === afterFile.lines.length - 1 &&
        !afterFile.trailingNewline
      ) {
        lines.push("\\ No newline at end of file");
      }
    }
  }

  return `${lines.join("\n")}\n`;
}
