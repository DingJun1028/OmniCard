import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OmniCardGame } from "../src/engine.js";
import { diffSnapshots, replayEntry, renderReplayReport, serializeSnapshot } from "../src/replay.js";

function playExampleTurn() {
  const game = new OmniCardGame({
    startingMana: 4,
    maxMana: 4,
    startingHand: ["OMNI-001"],
    handSize: 0,
    deckSize: 1,
    deckSeed: 1
  });
  game.startTurn();
  game.advancePhase();
  const before = game.snapshot();
  game.playCard("OMNI-001", [1, 2]);
  return { game, before, after: game.snapshot() };
}

describe("serializeSnapshot", () => {
  it("serializes scalar and list fields deterministically", () => {
    const { after } = playExampleTurn();
    const text = serializeSnapshot(after);
    expect(text).toContain("turn: 1");
    expect(text).toContain("phase: MAIN");
    expect(text).toContain("path: GATE::CARD_PLAY::OMNI-001::1::002");
    expect(text).toContain("played: GATE::CARD_PLAY::OMNI-001::1::001");
    expect(text.endsWith("\n")).toBe(true);
    expect(serializeSnapshot(after)).toBe(text);
  });
});

describe("diffSnapshots", () => {
  it("produces a git-style diff between two snapshots", () => {
    const { before, after } = playExampleTurn();
    const diff = diffSnapshots(before, after);
    expect(diff).toContain("diff --git a/before.snapshot b/after.snapshot");
    expect(diff).toContain("+played: GATE::CARD_PLAY::OMNI-001::1::001");
    expect(diff).toContain("@@");
  });

  const gitAvailable = spawnSync("git", ["--version"], { encoding: "utf8" }).status === 0;

  it.skipIf(!gitAvailable)("matches git diff --no-index byte for byte", () => {
    const { before, after } = playExampleTurn();
    const dir = mkdtempSync(join(tmpdir(), "omnicard-replay-"));
    writeFileSync(join(dir, "before.snapshot"), serializeSnapshot(before));
    writeFileSync(join(dir, "after.snapshot"), serializeSnapshot(after));
    const git = spawnSync(
      "git",
      ["diff", "--no-index", "--", "before.snapshot", "after.snapshot"],
      { cwd: dir, encoding: "utf8" }
    );
    expect(git.status === 0 || git.status === 1).toBe(true);
    expect(diffSnapshots(before, after)).toBe(git.stdout);
  });
});

describe("replay report", () => {
  it("builds a GitHub summary entry with a diff block", () => {
    const { before, after } = playExampleTurn();
    const pass = replayEntry("turn 1 replay", before, after, { status: "pass" });
    expect(pass.status).toBe("pass");
    expect(pass.diff).toContain("diff --git");

    const fail = replayEntry("turn 1 regression", before, after, {
      status: "fail",
      message: "enemyHp changed unexpectedly"
    });
    const report = renderReplayReport([pass, fail]);
    expect(report).toContain("✅ **turn 1 replay** — PASS");
    expect(report).toContain("❌ **turn 1 regression** — FAIL");
    expect(report).toContain("```diff");
    expect(report).toContain("<details>");
    expect(report).toContain("enemyHp changed unexpectedly");
  });
});
