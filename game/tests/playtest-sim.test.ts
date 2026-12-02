import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { autoPlayTurn, assessSituation } from "../src/omni-spirit.js";

export interface SimStats {
  games: number;
  wins: number;
  losses: number;
  winRate: number;
  avgTurns: number;
  avgPlayerHpLeft: number;
  avgEnemyHpLeft: number;
  avgCardsPlayed: number;
  avgBadges: number;
}

export function simulateGames(count: number, seedBase = 1000): SimStats {
  let wins = 0;
  let turnsTotal = 0;
  let playerHpTotal = 0;
  let enemyHpTotal = 0;
  let cardsTotal = 0;
  let badgesTotal = 0;
  for (let i = 0; i < count; i += 1) {
    const game = new OmniCardGame({
      handSize: 4,
      deckSize: 12,
      deckSeed: seedBase + i,
      startingMana: 3,
      enemyAttackEveryTurns: 2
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
        break; // 回合上限/勝負結束時 startTurn 會擲 Game Over
      }
      guard += 1;
    }
    const snap = game.snapshot();
    if (snap.status === "won") wins += 1;
    turnsTotal += snap.turn;
    playerHpTotal += snap.hp;
    enemyHpTotal += snap.enemyHp;
    cardsTotal += snap.playedGateIds.length;
    badgesTotal += snap.badges.length;
  }
  return {
    games: count,
    wins,
    losses: count - wins,
    winRate: wins / count,
    avgTurns: turnsTotal / count,
    avgPlayerHpLeft: playerHpTotal / count,
    avgEnemyHpLeft: enemyHpTotal / count,
    avgCardsPlayed: cardsTotal / count,
    avgBadges: badgesTotal / count
  };
}

describe("headless playtest simulation (精靈 autoPlay)", () => {
  it("runs 40 simulated games and reports sane metrics", () => {
    const stats = simulateGames(40);
    console.log("PLAYTEST-STATS", JSON.stringify(stats));
    expect(stats.games).toBe(40);
    expect(stats.winRate).toBeGreaterThanOrEqual(0);
    expect(stats.winRate).toBeLessThanOrEqual(1);
    expect(stats.avgTurns).toBeGreaterThan(0);
    expect(stats.avgCardsPlayed).toBeGreaterThan(0);
    expect(assessSituation).toBeDefined();
  });
});
