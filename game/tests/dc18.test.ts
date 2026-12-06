import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC18_CARDS } from "../src/dc18-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC18 venomfen card pack", () => {
  it("registers 9 DC18 cards in ALL_CARDS with expected rarities", () => {
    expect(DC18_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC18_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC18-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC18-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC18-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC18-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC18_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("venom deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 921,
      startingMana: 9,
      startingHand: ["DC18-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC18-001", [1]); // venom:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingVenom: number };
    expect(g.pendingVenom).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingVenom).toBe(0);
  });

  it("antidote heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 922,
      startingMana: 9,
      startingHand: ["DC18-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC18-002", [1]); // antidote:3
    const g = game as unknown as { pendingAntidote: number };
    expect(g.pendingAntidote).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingAntidote).toBe(0);
  });

  it("plague consumes all venom stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 923,
      startingMana: 9,
      startingHand: ["DC18-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC18-006", [1, 2]); // venom:4 then plague:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingVenom: number };
    expect(g.pendingVenom).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("venom/antidote persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 924,
      startingMana: 9,
      startingHand: ["DC18-001", "DC18-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC18-001", [1]); // venom:2
    game.playCard("DC18-002", [1]); // antidote:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingVenom: number;
      pendingAntidote: number;
    };
    expect(restored.pendingVenom).toBe(2);
    expect(restored.pendingAntidote).toBe(3);
  });
});
