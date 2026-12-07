import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC25_CARDS } from "../src/dc25-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC25 thornweald card pack", () => {
  it("registers 9 DC25 cards in ALL_CARDS with expected rarities", () => {
    expect(DC25_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC25_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC25-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC25-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC25-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC25-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC25_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("briar deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 991,
      startingMana: 9,
      startingHand: ["DC25-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC25-001", [1]); // briar:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingBriar: number };
    expect(g.pendingBriar).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingBriar).toBe(0);
  });

  it("sap heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 992,
      startingMana: 9,
      startingHand: ["DC25-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC25-002", [1]); // sap:3
    const g = game as unknown as { pendingSap: number };
    expect(g.pendingSap).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingSap).toBe(0);
  });

  it("overgrow consumes all briar stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 993,
      startingMana: 9,
      startingHand: ["DC25-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC25-006", [1, 2]); // briar:4 then overgrow:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingBriar: number };
    expect(g.pendingBriar).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("briar/sap persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 994,
      startingMana: 9,
      startingHand: ["DC25-001", "DC25-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC25-001", [1]); // briar:2
    game.playCard("DC25-002", [1]); // sap:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingBriar: number;
      pendingSap: number;
    };
    expect(restored.pendingBriar).toBe(2);
    expect(restored.pendingSap).toBe(3);
  });
});
