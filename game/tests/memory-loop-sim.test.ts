import { afterEach, describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { FACTIONS } from "../src/factions.js";
import {
  autoPlayTurn,
  exportSpiritMemory,
  loadSpiritMemory,
  resetSpiritMemory,
  spiritGuide,
  spiritMemoryStats,
  spiritRecommendLoadout
} from "../src/omni-spirit.js";

function playBotGame(factionColor: string, seed: number): string {
  const game = new OmniCardGame({
    handSize: 4,
    deckSize: 12,
    deckSeed: seed,
    startingMana: 3,
    enemyAttackEveryTurns: 2,
    config: { enemyHp: 8, enemyAttackPower: 1, startingHp: 30 }
  });
  game.chooseFaction(factionColor);
  game.completeQuest("NEWBIE-001");
  let guard = 0;
  while (game.status === "in_progress" && guard < 30) {
    try {
      game.startTurn();
      game.advancePhase();
      autoPlayTurn(game);
      game.endTurn();
    } catch {
      break;
    }
    guard += 1;
  }
  return game.snapshot().status;
}

describe("spirit memory loop: long-run simulation across all 10 factions", () => {
  afterEach(() => {
    resetSpiritMemory();
  });

  it("converges to a winning loadout recommendation, awakens, persists, and guides", () => {
    resetSpiritMemory();
    const winsByFaction: Record<string, number> = {};
    for (const f of FACTIONS) {
      for (let i = 0; i < 3; i += 1) {
        const status = playBotGame(f.color, 7000 + i * 17 + FACTIONS.indexOf(f));
        winsByFaction[f.id] = (winsByFaction[f.id] ?? 0) + (status === "won" ? 1 : 0);
      }
    }
    const totalWins = Object.values(winsByFaction).reduce((a, b) => a + b, 0);
    expect(totalWins).toBeGreaterThan(0);

    const stats = spiritMemoryStats();
    expect(stats.sampleCount).toBeGreaterThanOrEqual(30);
    expect(stats.awakeningLevel).toBeGreaterThanOrEqual(1);
    expect(stats.awakeningLevelName).not.toBe("dormant");

    const rec = spiritRecommendLoadout();
    expect(rec).not.toBeNull();
    expect(rec?.factionId === null).toBe(false);
    expect(FACTIONS.some((f) => f.id === rec?.factionId)).toBe(true);
    expect(rec?.winRate).toBeGreaterThan(0);
    expect(rec?.samples).toBeGreaterThanOrEqual(3);

    const saved = exportSpiritMemory();
    resetSpiritMemory();
    expect(spiritMemoryStats().sampleCount).toBe(0);
    expect(loadSpiritMemory(saved)).toBe(true);
    expect(spiritMemoryStats().sampleCount).toBe(stats.sampleCount);
    expect(spiritMemoryStats().winRate).toBeCloseTo(stats.winRate);

    const g = new OmniCardGame({
      handSize: 4,
      deckSize: 12,
      deckSeed: 7999,
      startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g.completeQuest("NEWBIE-001");
    g.startTurn();
    const hints = spiritGuide(g);
    expect(hints.some((h) => h.includes("FANG-"))).toBe(true);
    expect(hints.some((h) => h.includes(rec?.factionId ?? "__none__"))).toBe(true);
  });
});
