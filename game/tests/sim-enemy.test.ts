import { it } from "vitest";
import { OmniCardGame } from "../src/engine.js";
import { autoPlayTurn } from "../src/omni-spirit.js";

it("sim with enemy turns enabled", () => {
  let wins = 0, turns = 0, hpLeft = 0;
  const N = 40;
  for (let i = 0; i < N; i += 1) {
    const g = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 2000 + i, startingMana: 3,
      enemyAttackEveryTurns: 2,
      config: { enemyTurnEnabled: true, maxTurns: 12 }
    });
    g.completeQuest("NEWBIE-001");
    let guard = 0;
    while (g.status === "in_progress" && guard < 30) {
      try { g.startTurn(); g.advancePhase(); autoPlayTurn(g); g.endTurn(); } catch { break; }
      guard += 1;
    }
    const s = g.snapshot();
    if (s.status === "won") wins += 1;
    turns += s.turn; hpLeft += s.hp;
  }
  console.log("ENEMY-TURN-SIM", JSON.stringify({ games: N, winRate: wins / N, avgTurns: turns / N, avgHpLeft: hpLeft / N }));
});
