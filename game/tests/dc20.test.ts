import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC20_CARDS } from "../src/dc20-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC20 umbraldeep card pack", () => {
  it("registers 9 DC20 cards in ALL_CARDS with expected rarities", () => {
    expect(DC20_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC20_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC20-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC20-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC20-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC20-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC20_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("shade deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 941,
      startingMana: 9,
      startingHand: ["DC20-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC20-001", [1]); // shade:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingShade: number };
    expect(g.pendingShade).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingShade).toBe(0);
  });

  it("dusk heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 942,
      startingMana: 9,
      startingHand: ["DC20-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC20-002", [1]); // dusk:3
    const g = game as unknown as { pendingDusk: number };
    expect(g.pendingDusk).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingDusk).toBe(0);
  });

  it("abyss consumes all shade stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 943,
      startingMana: 9,
      startingHand: ["DC20-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC20-006", [1, 2]); // shade:4 then abyss:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingShade: number };
    expect(g.pendingShade).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("shade/dusk persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 944,
      startingMana: 9,
      startingHand: ["DC20-001", "DC20-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC20-001", [1]); // shade:2
    game.playCard("DC20-002", [1]); // dusk:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingShade: number;
      pendingDusk: number;
    };
    expect(restored.pendingShade).toBe(2);
    expect(restored.pendingDusk).toBe(3);
  });
});
