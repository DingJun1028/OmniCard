import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DIFFICULTY_PRESETS, type Difficulty } from "../src/config.js";
import { FACTIONS } from "../src/factions.js";
import { autoPlayTurn } from "../src/omni-spirit.js";

function playOne(difficulty: Difficulty, factionColor: string | null, seed: number): boolean {
  const game = new OmniCardGame({
    handSize: 4, deckSize: 12, deckSeed: seed, startingMana: 3, difficulty
  });
  if (factionColor !== null) {
    game.chooseFaction(factionColor);
  }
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
  return game.snapshot().status === "won";
}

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

  it("post-resonance balance: every faction can win on normal; nightmare stays punishing", () => {
    const perFactionNormal: Record<string, number> = {};
    let normalWins = 0;
    let nightmareWins = 0;
    const per = 5;
    for (const f of FACTIONS) {
      let wins = 0;
      for (let i = 0; i < per; i += 1) {
        if (playOne("normal", f.color, 5000 + FACTIONS.indexOf(f) * 10 + i)) {
          wins += 1;
          normalWins += 1;
        }
      }
      perFactionNormal[f.id] = wins;
    }
    for (const f of FACTIONS) {
      for (let i = 0; i < per; i += 1) {
        if (playOne("nightmare", f.color, 6000 + FACTIONS.indexOf(f) * 10 + i)) {
          nightmareWins += 1;
        }
      }
    }
    const total = FACTIONS.length * per;
    const normalRate = normalWins / total;
    const nightmareRate = nightmareWins / total;
    console.log("SIM-BALANCE", JSON.stringify({ normalRate, nightmareRate, perFactionNormal }));
    expect(Object.values(perFactionNormal).every((w) => w > 0)).toBe(true);
    expect(normalRate).toBeGreaterThan(nightmareRate);
    expect(nightmareRate).toBeLessThan(1);
  });
});
