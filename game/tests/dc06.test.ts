import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC06_CARDS } from "../src/dc06-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC06 vigilance (audit) card pack", () => {
  it("registers 4 DC06 cards in ALL_CARDS with escalating rarity", () => {
    expect(DC06_CARDS).toHaveLength(4);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC06_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC06-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC06-002")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC06-003")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC06-004")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes eternal-vigilance audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC06_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("DC06-003 chains embargo into lockout_win via path [1, 2]", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 201,
      startingMana: 9,
      startingHand: ["DC06-003"],
      config: { enemyHp: 30, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const before = game.snapshot().enemyEmbargoed;
    game.playCard("DC06-003", [1, 2]);
    expect(game.snapshot().enemyEmbargoed).toBe(before + 2);
  });

  it("awards ACH-DC06-ALL when all 4 DC06 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 202,
      currency: 0,
      collection: ["DC06-001", "DC06-002", "DC06-003", "DC06-004"]
    });
    expect(game.snapshot().badges).not.toContain("ACH-DC06-ALL");
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC06-ALL");
  });
});
