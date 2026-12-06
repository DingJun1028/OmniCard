import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC22_CARDS } from "../src/dc22-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC22 embercrucible card pack", () => {
  it("registers 9 DC22 cards in ALL_CARDS with expected rarities", () => {
    expect(DC22_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC22_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC22-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC22-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC22-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC22-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC22_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("ember deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 961,
      startingMana: 9,
      startingHand: ["DC22-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC22-001", [1]); // ember:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingEmber: number };
    expect(g.pendingEmber).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingEmber).toBe(0);
  });

  it("warmth heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 962,
      startingMana: 9,
      startingHand: ["DC22-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC22-002", [1]); // warmth:3
    const g = game as unknown as { pendingWarmth: number };
    expect(g.pendingWarmth).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingWarmth).toBe(0);
  });

  it("inferno consumes all ember stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 963,
      startingMana: 9,
      startingHand: ["DC22-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC22-006", [1, 2]); // ember:4 then inferno:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingEmber: number };
    expect(g.pendingEmber).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("ember/warmth persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 964,
      startingMana: 9,
      startingHand: ["DC22-001", "DC22-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC22-001", [1]); // ember:2
    game.playCard("DC22-002", [1]); // warmth:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingEmber: number;
      pendingWarmth: number;
    };
    expect(restored.pendingEmber).toBe(2);
    expect(restored.pendingWarmth).toBe(3);
  });
});
