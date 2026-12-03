import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC04_CARDS } from "../src/dc04-cards.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { validateChoiceTree, detectChoiceCycle } from "../../src/index.js";

describe("DC04 card pool (abyss series)", () => {
  it("registers exactly 4 cards in ALL_CARDS with fixed color/rarity", () => {
    expect(DC04_CARDS).toHaveLength(4);
    const ids = DC04_CARDS.map((c) => c.cardId);
    expect(ids).toEqual(["DC04-001", "DC04-002", "DC04-003", "DC04-004"]);
    for (const c of DC04_CARDS) {
      expect(ALL_CARDS.map((x) => x.cardId)).toContain(c.cardId);
      expect(c.color).toBeDefined();
      expect(c.rarity).toBeDefined();
    }
    expect(findCardDefAny("dc04-004")?.rarity).toBe("稀有");
  });

  it("every DC04 choice tree is valid and cycle-free", () => {
    for (const c of DC04_CARDS) {
      const tree = buildCardChoiceTree(c, 1);
      expect(validateChoiceTree(tree.map((n) => n.gate))).toEqual([]);
      expect(detectChoiceCycle(tree.map((n) => n.gate))).toBeNull();
    }
  });

  it("DC04 cards are playable in engine and produce effects", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 10,
      deckSeed: 5,
      startingMana: 10,
      maxMana: 10,
      startingHand: ["DC04-001", "DC04-004"],
      collection: ["DC04-001", "DC04-004"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 50 }
    });
    game.startTurn();
    game.advancePhase();
    const before = game.snapshot().enemyHp;
    game.playCard("DC04-001", [1]);
    expect(game.snapshot().enemyHp).toBe(before - 2);
    game.playCard("DC04-004", [1, 2]);
    expect(game.snapshot().enemyEmbargoed).toBe(1);
    expect(game.snapshot().enemyHp).toBe(before - 2 - 4 - 4);
  });
});
