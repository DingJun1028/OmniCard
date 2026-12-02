import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { PROFICIENCY_RANKS, proficiencyRankName } from "../src/proficiency.js";

function newGame(hand: string[], mana: number, extra?: ConstructorParameters<typeof OmniCardGame>[0]): OmniCardGame {
  return new OmniCardGame({
    startingMana: mana,
    handSize: 0,
    deckSize: hand.length + 6,
    deckSeed: 3,
    startingHand: hand,
    collection: hand,
    enemyAttackEveryTurns: 99,
    enemyHp: 30,
    ...extra
  });
}

describe("proficiency: uses and promotion", () => {
  it("playing a card accumulates uses", () => {
    const game = newGame(["OMNI-002", "OMNI-002", "OMNI-002"], 9);
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]);
    expect(game.proficiencyOf("OMNI-002")).toEqual({ uses: 1, level: 0 });
  });

  it("promotes at the configured threshold and boosts effect values", () => {
    const game = newGame(
      ["OMNI-002", "OMNI-002", "OMNI-002"],
      10,
      { config: { proficiencyRankThresholds: [2, 4], proficiencyMaxLevel: 4, proficiencyBonusPerLevel: 1 } }
    );
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]); // uses 1, level 0 -> damage 2
    game.playCard("OMNI-002", [1]); // uses 2 -> promotes to level 1 after this play
    game.playCard("OMNI-002", [1]); // level 1 -> damage 2+1=3
    const prof = game.proficiencyOf("OMNI-002");
    expect(prof.uses).toBe(3);
    expect(prof.level).toBe(1);
    const snap = game.snapshot();
    expect(snap.enemyHp).toBe(30 - 2 - 2 - 3);
    expect(snap.proficiencies["OMNI-002"]).toEqual({ uses: 3, level: 1 });
  });

  it("caps at max level", () => {
    const game = newGame(
      Array(8).fill("OMNI-001"),
      10,
      { config: { proficiencyRankThresholds: [1, 2, 3, 4, 5], proficiencyMaxLevel: 2, proficiencyBonusPerLevel: 1 } }
    );
    game.startTurn();
    game.advancePhase();
    for (let i = 0; i < 6; i += 1) {
      game.playCard("OMNI-001", [1]);
    }
    expect(game.proficiencyOf("OMNI-001").level).toBe(2);
  });

  it("unplayed cards have zero proficiency", () => {
    const game = newGame(["OMNI-002"], 3);
    expect(game.proficiencyOf("DC03-001")).toEqual({ uses: 0, level: 0 });
  });
});

describe("proficiency: ranks", () => {
  it("five ranks map to levels 0..4", () => {
    expect(PROFICIENCY_RANKS).toHaveLength(5);
    expect(proficiencyRankName(0)).toBe("\u65b0\u624b");
    expect(proficiencyRankName(1)).toBe("\u5c08\u5bb6");
    expect(proficiencyRankName(2)).toBe("\u6977\u6a21");
    expect(proficiencyRankName(3)).toBe("\u5927\u5e2b");
    expect(proficiencyRankName(4)).toBe("\u5178\u7bc4");
  });

  it("card rank follows battle uses", () => {
    const game = newGame(Array(25).fill("OMNI-001"), 10, { config: { proficiencyRankThresholds: [2] } });
    expect(game.proficiencyRank("OMNI-001")).toBe("\u65b0\u624b");
    for (let i = 0; i < 10; i += 1) { game.startTurn(); game.advancePhase(); game.playCard("OMNI-001", [1]); game.endTurn(); }
    expect(game.proficiencyRank("OMNI-001")).toBe("\u5c08\u5bb6");
  });
});
