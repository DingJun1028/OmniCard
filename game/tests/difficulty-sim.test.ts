import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DIFFICULTY_PRESETS } from "../src/config.js";
import { autoPlayTurn } from "../src/omni-spirit.js";

function winRate(difficulty: "easy" | "normal" | "hard" | "nightmare", count: number, seedBase: number): number {
  let wins = 0;
  for (let i = 0; i < count; i += 1) {
    const game = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: seedBase + i, startingMana: 3, difficulty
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
    if (game.snapshot().status === "won") wins += 1;
  }
  return wins / count;
}

describe("difficulty presets incl. nightmare (夢魘)", () => {
  it("defines 4 presets and nightmare is harder than normal for the bot", () => {
    expect(Object.keys(DIFFICULTY_PRESETS)).toEqual(["easy", "normal", "hard", "nightmare"]);
    const normal = winRate("normal", 30, 3000);
    const nightmare = winRate("nightmare", 30, 3000);
    console.log("SIM-DIFF", JSON.stringify({ normal, nightmare }));
    expect(nightmare).toBeLessThanOrEqual(normal);
    expect(nightmare).toBeLessThan(1); // bot does not always win on nightmare
  });
});
