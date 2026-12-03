import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC07_CARDS } from "../src/dc07-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC07 echo card pack", () => {
  it("registers 4 DC07 cards in ALL_CARDS with escalating rarity", () => {
    expect(DC07_CARDS).toHaveLength(4);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC07_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC07-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC07-002")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC07-003")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC07-004")?.rarity).toBe(RARITY_ORDER[2]);
  });

  it("passes eternal-vigilance audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC07_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("DC07-003 chains armor/recycle into draw via path [1, 2]", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 301,
      startingMana: 9,
      startingHand: ["DC07-003"],
      config: { enemyHp: 30, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const armorBefore = game.snapshot().armor;
    const played = game.playCard("DC07-003", [1, 2]);
    expect(played.length).toBeGreaterThan(0);
    expect(game.snapshot().armor).toBeGreaterThanOrEqual(armorBefore + 2);
  });

  it("awards ACH-DC07-ALL when all 4 DC07 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 302,
      currency: 0,
      collection: ["DC07-001", "DC07-002", "DC07-003", "DC07-004"]
    });
    expect(game.snapshot().badges).not.toContain("ACH-DC07-ALL");
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC07-ALL");
  });
});
