import { SelfAwakeningMonitor } from "../../../src/index.js";
import { OmniCardGame } from "../../src/engine.js";
import { autoPlayTurn } from "../../src/omni-spirit.js";
import type { Difficulty } from "../../src/config.js";

export interface GrowthSimResult {
  monitor: SelfAwakeningMonitor;
  games: number;
  wins: number;
  winRate: number;
}

export function simulateWithGrowth(
  count: number,
  difficulty: Difficulty,
  seedBase = 1000,
  monitor?: SelfAwakeningMonitor
): GrowthSimResult {
  const active = monitor ?? new SelfAwakeningMonitor();
  const configHash = `difficulty:${difficulty}`;
  let wins = 0;
  for (let i = 0; i < count; i += 1) {
    const game = new OmniCardGame({
      handSize: 4,
      deckSize: 12,
      deckSeed: seedBase + i,
      startingMana: 3,
      difficulty
    });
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
    const snap = game.snapshot();
    const won = snap.status === "won";
    if (won) wins += 1;
    active.record({ configHash, won, score: snap.turn });
  }
  return { monitor: active, games: count, wins, winRate: wins / count };
}
