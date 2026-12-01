import {
  createContextDiff,
  renderGitHubSummary,
  type GitHubSummaryEntry
} from "../../src/index.js";
import type { OmniCardSnapshot } from "./types.js";

const SCALAR_LINES: readonly (keyof OmniCardSnapshot)[] = [
  "turn",
  "phase",
  "mana",
  "status",
  "hp",
  "enemyHp",
  "armor",
  "deckCount",
  "discardCount",
  "damageDealt",
  "damageTaken",
  "enemyEmbargoed",
  "imbalance",
  "entropy",
  "shards",
  "currency"
];

const LIST_LINES: readonly (readonly [key: keyof OmniCardSnapshot, prefix: string])[] = [
  ["activePath", "path"],
  ["playedGateIds", "played"],
  ["hand", "hand"],
  ["log", "log"],
  ["collection", "collection"],
  ["shop", "shop"]
];

export function serializeSnapshot(snapshot: OmniCardSnapshot): string {
  const lines: string[] = [];
  for (const key of SCALAR_LINES) {
    const value = snapshot[key];
    lines.push(`${key}: ${typeof value === "string" ? value : String(value ?? "none")}`);
  }
  for (const [key, prefix] of LIST_LINES) {
    const list = snapshot[key];
    if (Array.isArray(list)) {
      for (const item of list) {
        lines.push(`${prefix}: ${String(item)}`);
      }
    }
  }
  return lines.join("\n") + "\n";
}

export function diffSnapshots(before: OmniCardSnapshot, after: OmniCardSnapshot): string {
  return createContextDiff(serializeSnapshot(before), serializeSnapshot(after), {
    contextLines: 3,
    beforePath: "before.snapshot",
    afterPath: "after.snapshot"
  });
}

export interface ReplayEntryOptions {
  status?: "pass" | "fail";
  message?: string;
}

export function replayEntry(
  name: string,
  before: OmniCardSnapshot,
  after: OmniCardSnapshot,
  options?: ReplayEntryOptions
): GitHubSummaryEntry {
  return {
    name,
    status: options?.status ?? "pass",
    ...(options?.message !== undefined ? { message: options.message } : {}),
    diff: diffSnapshots(before, after)
  };
}

export function renderReplayReport(entries: readonly GitHubSummaryEntry[]): string {
  return renderGitHubSummary(entries);
}
