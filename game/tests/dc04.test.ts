import { describe, expect, it } from "vitest";
import { DC04_CARDS, findDc04Card } from "../src/dc04-cards.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { OmniCardGame } from "../src/engine.js";
import { detectChoiceCycle, validateChoiceTree } from "../../src/index.js";

describe("DC04 card pool integrity", () => {
  it("every DC04 card builds a valid choice tree and is registered", () => {
    for (const def of DC04_CARDS) {
      const tree = buildCardChoiceTree(def, 1);
      const gates = tree.map((node) => node.gate);
      expect(validateChoiceTree(gates), def.cardId).toEqual([]);
      expect(detectChoiceCycle(gates), def.cardId).toBeNull();
      expect(findDc04Card(def.cardId)?.cardId).toBe(def.cardId);
      expect(findCardDefAny(def.cardId)?.cardId).toBe(def.cardId);
      expect(ALL_CARDS.some((card) => card.cardId === def.cardId)).toBe(true);
    }
  });
});

function gameWith(hand: string[]) {
  return new OmniCardGame({
    startingMana: 6,
    maxMana: 6,
    startingHand: hand,
    handSize: 0,
    deckSize: 4,
    deckSeed: 1,
    enemyAttackPower: 0
  });
}

describe("resonate mechanic", () => {
  it("triggers when a same-color card was played earlier this turn", () => {
    const game = gameWith(["DC04-001", "DC04-004"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC04-001", [1]);
    expect(game.snapshot().enemyHp).toBe(29);
    game.playCard("DC04-004", [1, 2]);
    const snapshot = game.snapshot();
    expect(snapshot.enemyHp).toBe(27);
    expect(game.eventLog.some((line) => line.includes("共鳴觸發"))).toBe(true);
  });

  it("does not trigger on the first card of the turn", () => {
    const game = gameWith(["DC04-004"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC04-004", [1, 2]);
    expect(game.snapshot().enemyHp).toBe(30);
    expect(game.eventLog.some((line) => line.includes("共鳴未觸發"))).toBe(true);
  });

  it("does not trigger for a different color", () => {
    const game = gameWith(["DC04-001", "DC04-002"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC04-001", [1]);
    game.playCard("DC04-002", [1, 2]);
    expect(game.snapshot().enemyHp).toBe(27);
    expect(game.eventLog.some((line) => line.includes("共鳴未觸發"))).toBe(true);
  });
});
