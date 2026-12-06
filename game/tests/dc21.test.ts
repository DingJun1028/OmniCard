import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC21_CARDS } from "../src/dc21-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC21 runecourt card pack", () => {
  it("registers 9 DC21 cards in ALL_CARDS with expected rarities", () => {
    expect(DC21_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC21_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC21-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC21-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC21-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC21-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC21_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("rune deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 951,
      startingMana: 9,
      startingHand: ["DC21-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC21-001", [1]); // rune:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingRune: number };
    expect(g.pendingRune).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingRune).toBe(0);
  });

  it("channel heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 952,
      startingMana: 9,
      startingHand: ["DC21-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC21-002", [1]); // channel:3
    const g = game as unknown as { pendingChannel: number };
    expect(g.pendingChannel).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingChannel).toBe(0);
  });

  it("catalyst consumes all rune stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 953,
      startingMana: 9,
      startingHand: ["DC21-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC21-006", [1, 2]); // rune:4 then catalyst:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingRune: number };
    expect(g.pendingRune).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("rune/channel persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 954,
      startingMana: 9,
      startingHand: ["DC21-001", "DC21-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC21-001", [1]); // rune:2
    game.playCard("DC21-002", [1]); // channel:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingRune: number;
      pendingChannel: number;
    };
    expect(restored.pendingRune).toBe(2);
    expect(restored.pendingChannel).toBe(3);
  });
});
