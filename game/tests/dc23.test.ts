import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC23_CARDS } from "../src/dc23-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC23 forgeheart card pack", () => {
  it("registers 9 DC23 cards in ALL_CARDS with expected rarities", () => {
    expect(DC23_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC23_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC23-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC23-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC23-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC23-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC23_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("ingot deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 971,
      startingMana: 9,
      startingHand: ["DC23-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC23-001", [1]); // ingot:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingIngot: number };
    expect(g.pendingIngot).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingIngot).toBe(0);
  });

  it("temper heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 972,
      startingMana: 9,
      startingHand: ["DC23-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC23-002", [1]); // temper:3
    const g = game as unknown as { pendingTemper: number };
    expect(g.pendingTemper).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingTemper).toBe(0);
  });

  it("forge consumes all ingot stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 973,
      startingMana: 9,
      startingHand: ["DC23-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC23-006", [1, 2]); // ingot:4 then forge:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingIngot: number };
    expect(g.pendingIngot).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("ingot/temper persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 974,
      startingMana: 9,
      startingHand: ["DC23-001", "DC23-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC23-001", [1]); // ingot:2
    game.playCard("DC23-002", [1]); // temper:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingIngot: number;
      pendingTemper: number;
    };
    expect(restored.pendingIngot).toBe(2);
    expect(restored.pendingTemper).toBe(3);
  });
});
