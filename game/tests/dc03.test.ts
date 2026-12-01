import { describe, expect, it } from "vitest";
import { DC03_CARDS, findDc03Card } from "../src/dc03-cards.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { OmniCardGame } from "../src/engine.js";
import { detectChoiceCycle, validateChoiceTree } from "../../src/index.js";

describe("DC03 card pool integrity", () => {
  it("every DC03 card builds a valid choice tree", () => {
    for (const def of DC03_CARDS) {
      const tree = buildCardChoiceTree(def, 1);
      const gates = tree.map((node) => node.gate);
      expect(validateChoiceTree(gates), def.cardId).toEqual([]);
      expect(detectChoiceCycle(gates), def.cardId).toBeNull();
    }
  });

  it("is registered in the global card list", () => {
    for (const def of DC03_CARDS) {
      expect(findDc03Card(def.cardId)?.cardId).toBe(def.cardId);
      expect(findCardDefAny(def.cardId)?.cardId).toBe(def.cardId);
      expect(ALL_CARDS.some((card) => card.cardId === def.cardId)).toBe(true);
    }
  });
});

function gameWith(hand: string[], options?: ConstructorParameters<typeof OmniCardGame>[0]) {
  return new OmniCardGame({
    startingMana: 5,
    maxMana: 5,
    startingHand: hand,
    handSize: 0,
    deckSize: 2,
    deckSeed: 1,
    enemyAttackPower: 0,
    ...options
  });
}

describe("DC03 new mechanics", () => {
  it("lifesteal heals the player when dealing damage", () => {
    const game = gameWith(["DC03-002"], { startingHp: 20 });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-002", [1]);
    const snapshot = game.snapshot();
    expect(snapshot.enemyHp).toBe(28);
    expect(snapshot.hp).toBe(22);
  });

  it("thorns reflects damage on the next enemy attack", () => {
    const game = gameWith(["DC03-003"], {
      enemyAttackPower: 2,
      enemyAttackEveryTurns: 2
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-003", [1, 2]);
    game.startTurn();
    const snapshot = game.snapshot();
    expect(snapshot.turn).toBe(2);
    expect(snapshot.hp).toBe(28);
    expect(snapshot.enemyHp).toBe(27);
    expect(game.eventLog.some((line) => line.includes("荊棘反擊"))).toBe(true);
  });

  it("combo deals bonus damage only from the second card of the turn", () => {
    const game = gameWith(["DC03-001", "DC03-004"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-001", [1]);
    expect(game.snapshot().enemyHp).toBe(28);
    game.playCard("DC03-004", [1]);
    expect(game.snapshot().enemyHp).toBe(24);
    expect(game.eventLog.some((line) => line.includes("連擊觸發"))).toBe(true);
  });

  it("combo does not trigger on the first card of the turn", () => {
    const game = gameWith(["DC03-004"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-004", [1]);
    expect(game.snapshot().enemyHp).toBe(30);
    expect(game.eventLog.some((line) => line.includes("連擊未觸發"))).toBe(true);
  });

  it("overload detonates when mana reaches zero after paying the cost", () => {
    const game = gameWith(["DC03-005"], { startingMana: 4, maxMana: 4 });
    game.startTurn();
    game.advancePhase();
    const played = game.playCard("DC03-005", [1, 2]);
    expect(played[0]).toBe("GATE::CARD_PLAY::DC03-005::1::001");
    const snapshot = game.snapshot();
    expect(snapshot.enemyHp).toBe(19);
    expect(snapshot.mana).toBe(0);
    expect(game.eventLog.some((line) => line.includes("過載引爆"))).toBe(true);
  });

  it("overload stays charged when mana remains", () => {
    const game = gameWith(["DC03-005"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-005", [1, 2]);
    const snapshot = game.snapshot();
    expect(snapshot.enemyHp).toBe(24);
    expect(snapshot.mana).toBe(1);
    expect(game.eventLog.some((line) => line.includes("過載引爆"))).toBe(false);
  });

  it("DC03 event/problem/solution cards drive entropy and imbalance", () => {
    const game = gameWith(["DC03-006", "DC03-008"]);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-006", [1]);
    let snapshot = game.snapshot();
    expect(snapshot.entropy).toBe(3);
    expect(snapshot.imbalance).toBeCloseTo(0.2);
    game.playCard("DC03-008", [1, 2]);
    snapshot = game.snapshot();
    expect(snapshot.imbalance).toBeCloseTo(0);
    expect(snapshot.entropy).toBe(-1);
    expect(snapshot.enemyEmbargoed).toBe(2);
  });
});
