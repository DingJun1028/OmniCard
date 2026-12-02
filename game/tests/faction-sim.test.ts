import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { FACTIONS, assertFactionCoverage } from "../src/factions.js";
import { autoPlayTurn } from "../src/omni-spirit.js";
import { SelfAwakeningMonitor } from "../../src/index.js";

function simulateFactionGames(factionColor: string, count: number, seedBase: number): { wins: number } {
  let wins = 0;
  for (let i = 0; i < count; i += 1) {
    const game = new OmniCardGame({
      handSize: 4,
      deckSize: 12,
      deckSeed: seedBase + i,
      startingMana: 3,
      enemyAttackEveryTurns: 2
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
    if (game.snapshot().status === "won") wins += 1;
  }
  return { wins };
}

describe("faction rivalry simulation (十大陣營對決)", () => {
  it("all 10 factions are covered and every faction bot can win games", () => {
    assertFactionCoverage();
    const monitor = new SelfAwakeningMonitor();
    const results: Record<string, number> = {};
    for (const f of FACTIONS) {
      const { wins } = simulateFactionGames(f.color, 10, 9000);
      results[f.id] = wins;
      for (let w = 0; w < wins; w += 1) monitor.record({ configHash: `faction:${f.color}`, won: true, score: 1 });
      for (let l = 0; l < 10 - wins; l += 1) monitor.record({ configHash: `faction:${f.color}`, won: false, score: 0 });
    }
    expect(Object.keys(results)).toHaveLength(10);
    for (const f of FACTIONS) {
      expect(results[f.id]).toBeGreaterThan(0); // every faction viable
    }
    expect(monitor.sampleCount).toBe(100);
    expect(monitor.suggestConfig(5)).toMatch(/^faction:/); // best faction suggested
    console.log("FACTION-SIM", JSON.stringify(results));
  });
});
