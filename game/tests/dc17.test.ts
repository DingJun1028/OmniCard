import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC17_CARDS } from "../src/dc17-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC17 frostchasm card pack", () => {
  it("registers 9 DC17 cards in ALL_CARDS with expected rarities", () => {
    expect(DC17_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC17_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC17-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC17-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC17-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC17-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC17_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("frost deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 911,
      startingMana: 9,
      startingHand: ["DC17-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC17-001", [1]); // frost:2（青卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingFrost: number };
    expect(g.pendingFrost).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingFrost).toBe(0);
  });

  it("thaw heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 912,
      startingMana: 9,
      startingHand: ["DC17-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC17-002", [1]); // thaw:3
    const g = game as unknown as { pendingThaw: number };
    expect(g.pendingThaw).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingThaw).toBe(0);
  });

  it("avalanche consumes all frost stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 913,
      startingMana: 9,
      startingHand: ["DC17-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC17-006", [1, 2]); // frost:4 then avalanche:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingFrost: number };
    expect(g.pendingFrost).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("frost/thaw persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 914,
      startingMana: 9,
      startingHand: ["DC17-001", "DC17-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC17-001", [1]); // frost:2
    game.playCard("DC17-002", [1]); // thaw:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingFrost: number;
      pendingThaw: number;
    };
    expect(restored.pendingFrost).toBe(2);
    expect(restored.pendingThaw).toBe(3);
  });
});
