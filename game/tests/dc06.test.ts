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

  it("EXP-06 ultimate expedition requires max rank and rewards DC06-004 + badge", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 203,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 30, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp6 = game.availableExpeditions().find((d) => d.id === "EXP-06");
    expect(exp6).toBeDefined();
    expect(exp6?.reward.card).toBe("DC06-004");
    expect(exp6?.requiredRank).toBe(game.gameConfig.proficiencyMaxLevel);
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    expect(game.proficiencyOf("BASIC-001").level).toBe(game.gameConfig.proficiencyMaxLevel);
    game.startExpedition("EXP-06", "BASIC-001");
    let guard = 0;
    while (game.expedition !== null && guard < 20) {
      if (game.status === "in_progress") {
        game.endTurn();
      } else {
        game.startTurn();
      }
      guard += 1;
    }
    expect(game.expedition).toBeNull();
    expect(game.snapshot().collection).toContain("DC06-004");
    expect(game.snapshot().badges).toContain("ACH-EXP-06");
  });
});
