import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { HERO_GOD_CARDS } from "../src/hero-god-cards.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { validateChoiceTree, detectChoiceCycle } from "../../src/index.js";

describe("DC05: ten hero gods (十大英雄主神)", () => {
  it("registers exactly 10 cards, all top rarity", () => {
    expect(HERO_GOD_CARDS).toHaveLength(10);
    const ids = HERO_GOD_CARDS.map((c) => c.cardId);
    expect(ids).toEqual([
      "DC05-001", "DC05-002", "DC05-003", "DC05-004", "DC05-005",
      "DC05-006", "DC05-007", "DC05-008", "DC05-009", "DC05-010"
    ]);
    for (const c of HERO_GOD_CARDS) {
      expect(c.rarity).toBe("聖典");
      expect(ALL_CARDS.map((x) => x.cardId)).toContain(c.cardId);
      expect(c.choices.length).toBeGreaterThanOrEqual(2);
    }
    expect(findCardDefAny("dc05-008")?.cost).toBe(4);
  });

  it("every hero god choice tree is valid and cycle-free", () => {
    for (const c of HERO_GOD_CARDS) {
      const tree = buildCardChoiceTree(c, 1);
      expect(validateChoiceTree(tree.map((n) => n.gate))).toEqual([]);
      expect(detectChoiceCycle(tree.map((n) => n.gate))).toBeNull();
    }
  });

  it("hero gods are playable and produce their signature effects", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 10,
      deckSeed: 5,
      startingMana: 10,
      maxMana: 10,
      startingHand: ["DC05-001", "DC05-003"],
      collection: ["DC05-001", "DC05-003"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 100, enemyAttackPower: 0, startingHp: 50 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC05-001", [1, 2]);
    expect(game.snapshot().enemyHp).toBe(100 - 4 - 2);
    game.playCard("DC05-003", [1]);
    expect(game.snapshot().enemyEmbargoed).toBe(1);
    expect(game.snapshot().enemyHp).toBe(100 - 6 - 3);
  });
});
