import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC19_CARDS } from "../src/dc19-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC19 hallowlight card pack", () => {
  it("registers 9 DC19 cards in ALL_CARDS with expected rarities", () => {
    expect(DC19_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC19_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC19-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC19-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC19-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC19-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC19_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("radiance deals its stacks as damage to the enemy at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 931,
      startingMana: 9,
      startingHand: ["DC19-001"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC19-001", [1]); // radiance:2（綠卡，場域 橙，無同色 +1）
    const g = game as unknown as { pendingRadiance: number };
    expect(g.pendingRadiance).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 2);
    expect(g.pendingRadiance).toBe(0);
  });

  it("blessing heals its stacks at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 932,
      startingMana: 9,
      startingHand: ["DC19-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 10 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC19-002", [1]); // blessing:3
    const g = game as unknown as { pendingBlessing: number };
    expect(g.pendingBlessing).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(g.pendingBlessing).toBe(0);
  });

  it("judgment consumes all radiance stacks for +2 damage per stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 933,
      startingMana: 9,
      startingHand: ["DC19-006"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC19-006", [1, 2]); // radiance:4 then judgment:1 → 4*2 = 8 bonus
    const g = game as unknown as { pendingRadiance: number };
    expect(g.pendingRadiance).toBe(0);
    expect(game.snapshot().damageDealt - dealtBefore).toBe(8);
  });

  it("radiance/blessing persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 934,
      startingMana: 9,
      startingHand: ["DC19-001", "DC19-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC19-001", [1]); // radiance:2
    game.playCard("DC19-002", [1]); // blessing:3
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingRadiance: number;
      pendingBlessing: number;
    };
    expect(restored.pendingRadiance).toBe(2);
    expect(restored.pendingBlessing).toBe(3);
  });
});
