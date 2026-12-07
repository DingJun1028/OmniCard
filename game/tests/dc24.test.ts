import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC24_CARDS } from "../src/dc24-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC24 crystalspire card pack", () => {
  it("registers 9 DC24 cards in ALL_CARDS with expected rarities", () => {
    expect(DC24_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC24_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC24-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC24-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC24-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC24-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC24_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("crystal deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 981,
      startingMana: 9,
      startingHand: ["DC24-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC24-001", [1]); // crystal:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingCrystal: number };
    expect(g.pendingCrystal).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingCrystal).toBe(0);
  });

  it("prism heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 982,
      startingMana: 9,
      startingHand: ["DC24-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC24-002", [1]); // prism:3
    const g = game as unknown as { pendingPrism: number };
    expect(g.pendingPrism).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingPrism).toBe(0);
  });

  it("refract consumes all crystal stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 983,
      startingMana: 9,
      startingHand: ["DC24-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC24-006", [1, 2]); // crystal:4 then refract:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingCrystal: number };
    expect(g.pendingCrystal).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("crystal/prism persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 984,
      startingMana: 9,
      startingHand: ["DC24-001", "DC24-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC24-001", [1]); // crystal:2
    game.playCard("DC24-002", [1]); // prism:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingCrystal: number;
      pendingPrism: number;
    };
    expect(restored.pendingCrystal).toBe(2);
    expect(restored.pendingPrism).toBe(3);
  });
});
