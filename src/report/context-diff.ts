import { createHash } from "node:crypto";

export interface ContextDiffOptions {
  contextLines?: number;
  beforePath?: string;
  afterPath?: string;
}

interface SourceLine {
  content: string;
  terminated: boolean;
}

type DiffOpType = "context" | "del" | "add";

interface DiffOp {
  type: DiffOpType;
  content: string;
  oldIndex: number;
  newIndex: number;
}

interface Hunk {
  start: number;
  end: number;
}

const DEFAULT_CONTEXT_LINES = 3;

const FUNCNAME_PATTERN = /^[A-Za-z$_]/;

const NO_NEWLINE_MARKER = "\\ No newline at end of file";

function splitLines(text: string): SourceLine[] {
  if (text.length === 0) {
    return [];
  }
  const terminated = text.endsWith("\n");
  const raw = text.split("\n");
  const contents = terminated ? raw.slice(0, -1) : raw;
  return contents.map((content, index) => ({
    content,
    terminated: terminated ? true : index < contents.length - 1
  }));
}

function sameLine(a: SourceLine | undefined, b: SourceLine | undefined): boolean {
  return (
    a !== undefined &&
    b !== undefined &&
    a.content === b.content &&
    a.terminated === b.terminated
  );
}

function buildOps(a: SourceLine[], b: SourceLine[]): DiffOp[] {
  const m = a.length;
  const n = b.length;
  const width = n + 1;
  const dp: number[] = new Array<number>((m + 1) * width).fill(0);
  const at = (i: number, j: number): number => dp[i * width + j] ?? 0;
  const set = (i: number, j: number, value: number): void => {
    dp[i * width + j] = value;
  };
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (sameLine(a[i], b[j])) {
        set(i, j, at(i + 1, j + 1) + 1);
      } else {
        set(i, j, Math.max(at(i + 1, j), at(i, j + 1)));
      }
    }
  }

  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (sameLine(a[i], b[j])) {
      const line = a[i];
      ops.push({ type: "context", content: line?.content ?? "", oldIndex: i, newIndex: j });
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) {
      const line = a[i];
      ops.push({ type: "del", content: line?.content ?? "", oldIndex: i, newIndex: -1 });
      i++;
    } else {
      const line = b[j];
      ops.push({ type: "add", content: line?.content ?? "", oldIndex: -1, newIndex: j });
      j++;
    }
  }
  while (i < m) {
    const line = a[i];
    ops.push({ type: "del", content: line?.content ?? "", oldIndex: i, newIndex: -1 });
    i++;
  }
  while (j < n) {
    const line = b[j];
    ops.push({ type: "add", content: line?.content ?? "", oldIndex: -1, newIndex: j });
    j++;
  }
  return ops;
}

function groupHunks(ops: DiffOp[], context: number): Hunk[] {
  const changeIndices: number[] = [];
  ops.forEach((op, index) => {
    if (op.type !== "context") {
      changeIndices.push(index);
    }
  });
  if (changeIndices.length === 0) {
    return [];
  }
  const expand = (first: number, last: number): Hunk => ({
    start: Math.max(0, first - context),
    end: Math.min(ops.length - 1, last + context)
  });

  const hunks: Hunk[] = [];
  let first = changeIndices[0] ?? 0;
  let last = first;
  for (let k = 1; k < changeIndices.length; k++) {
    const index = changeIndices[k] ?? last;
    if (index - last - 1 <= 2 * context) {
      last = index;
    } else {
      hunks.push(expand(first, last));
      first = index;
      last = index;
    }
  }
  hunks.push(expand(first, last));
  return hunks;
}

function gitBlobHash(content: string): string {
  return createHash("sha1")
    .update(`blob ${Buffer.byteLength(content)}\0`)
    .update(content)
    .digest("hex")
    .slice(0, 7);
}

function formatRange(start: number, count: number): string {
  if (count === 0) {
    return `${start - 1},0`;
  }
  if (count === 1) {
    return `${start}`;
  }
  return `${start},${count}`;
}

function findHunkHeading(a: SourceLine[], scanFromIndex: number): string | undefined {
  for (let i = scanFromIndex; i >= 0; i--) {
    const line = a[i];
    if (line !== undefined && FUNCNAME_PATTERN.test(line.content)) {
      return line.content;
    }
  }
  return undefined;
}

export function createContextDiff(
  before: string,
  after: string,
  options?: ContextDiffOptions
): string {
  const context = options?.contextLines ?? DEFAULT_CONTEXT_LINES;
  const beforePath = options?.beforePath ?? "before.txt";
  const afterPath = options?.afterPath ?? "after.txt";

  const a = splitLines(before);
  const b = splitLines(after);
  const ops = buildOps(a, b);
  const hunks = groupHunks(ops, context);
  if (hunks.length === 0) {
    return "";
  }

  const out: string[] = [];
  out.push(`diff --git a/${beforePath} b/${afterPath}`);
  out.push(`index ${gitBlobHash(before)}..${gitBlobHash(after)} 100644`);
  out.push(`--- a/${beforePath}`);
  out.push(`+++ b/${afterPath}`);

  const oldBefore: number[] = new Array<number>(ops.length + 1).fill(0);
  const newBefore: number[] = new Array<number>(ops.length + 1).fill(0);
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    oldBefore[k + 1] = (oldBefore[k] ?? 0) + (op?.type === "add" ? 0 : 1);
    newBefore[k + 1] = (newBefore[k] ?? 0) + (op?.type === "del" ? 0 : 1);
  }

  for (const hunk of hunks) {
    const hunkOps = ops.slice(hunk.start, hunk.end + 1);
    const oldLine = (oldBefore[hunk.start] ?? 0) + 1;
    const newLine = (newBefore[hunk.start] ?? 0) + 1;
    let oldCount = 0;
    let newCount = 0;
    for (const op of hunkOps) {
      if (op.type === "add") {
        newCount++;
      } else if (op.type === "del") {
        oldCount++;
      } else {
        oldCount++;
        newCount++;
      }
    }

    const heading = findHunkHeading(a, oldLine - 2);
    out.push(
      `@@ -${formatRange(oldLine, oldCount)} +${formatRange(newLine, newCount)} @@` +
        (heading === undefined ? "" : ` ${heading}`)
    );

    for (const op of hunkOps) {
      if (op.type === "context") {
        out.push(` ${op.content}`);
      } else if (op.type === "del") {
        out.push(`-${op.content}`);
      } else {
        out.push(`+${op.content}`);
      }
      if (op.type !== "add") {
        if (op.oldIndex === a.length - 1 && a[a.length - 1]?.terminated === false) {
          out.push(NO_NEWLINE_MARKER);
        }
      }
      if (op.type !== "del") {
        if (op.newIndex === b.length - 1 && b[b.length - 1]?.terminated === false) {
          out.push(NO_NEWLINE_MARKER);
        }
      }
    }
  }

  return out.join("\n") + "\n";
}
