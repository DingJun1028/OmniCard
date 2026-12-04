import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC08_CARDS } from "../src/dc08-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC08 astral ring card pack", () => {
  it("registers 9 DC08 cards in ALL_CARDS with expected rarities", () => {
    expect(DC08_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC08_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC08-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC08-002")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC08-005")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC08-008")?.rarity).toBe(RARITY_ORDER[3]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC08_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("lifesteal heals the hero when DC08-002 is played", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 401,
      startingMana: 9,
      startingHand: ["DC08-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    const hpBefore = game.snapshot().hp;
    game.playCard("DC08-002", [1]);
    expect(game.snapshot().hp).toBe(hpBefore + 2);
  });

  it("combo only fires from the second card played in a turn", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 402,
      startingMana: 9,
      startingHand: ["DC08-001", "DC08-004"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC08-001", [1]); // first card: combo path not taken, 2 damage
    const afterFirst = game.snapshot().enemyHp;
    expect(afterFirst).toBe(enemyBefore - 2);
    game.playCard("DC08-004", [1]); // second card, different color so no chain bonus: combo:4 fires
    expect(game.snapshot().enemyHp).toBe(afterFirst - 4);
  });

  it("thorns retaliates on the next enemy attack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 403,
      startingMana: 9,
      startingHand: ["DC08-003"],
      config: { enemyHp: 40, enemyAttackPower: 5, enemyAttackEveryTurns: 1, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC08-003", [1, 2]); // armor:3 + thorns:3
    const enemyBefore = game.snapshot().enemyHp;
    game.startTurn(); // turn 2: enemy attacks (every turn), thorns should reflect 3
    expect(game.snapshot().enemyHp).toBeLessThanOrEqual(enemyBefore - 3);
  });

  it("overload detonates when mana hits zero after the play", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 404,
      startingMana: 4,
      startingHand: ["DC08-005"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC08-005", [1, 2]); // damage:5 + overload:4, mana 4-4=0 -> boom
    expect(game.snapshot().mana).toBe(0);
    expect(game.snapshot().enemyHp).toBeLessThanOrEqual(enemyBefore - 5 - 4);
  });

  it("overload does not fire when mana remains after the play", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 405,
      startingMana: 6,
      startingHand: ["DC08-005"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC08-005", [1, 2]); // damage:5 + overload:4, mana 6-4=2 -> no boom
    expect(game.snapshot().mana).toBe(2);
    expect(game.snapshot().enemyHp).toBeLessThanOrEqual(enemyBefore - 5);
    expect(game.snapshot().enemyHp).toBeGreaterThan(enemyBefore - 9);
  });

  it("awards ACH-DC08-ALL when all 9 DC08 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 406,
      currency: 0,
      collection: DC08_CARDS.map((c) => c.cardId)
    });
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC08-ALL");
  });

  it("EXP-07 ultimate expedition rewards DC08-008 + badge ACH-EXP-07", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 407,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 40, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp7 = game.availableExpeditions().find((d) => d.id === "EXP-07");
    expect(exp7).toBeDefined();
    expect(exp7?.reward.card).toBe("DC08-008");
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.startExpedition("EXP-07", "BASIC-001");
    let guard = 0;
    while (game.expedition !== null && guard < 30) {
      if (game.status === "in_progress") {
        game.endTurn();
      } else {
        game.startTurn();
      }
      guard += 1;
    }
    expect(game.expedition).toBeNull();
    expect(game.snapshot().collection).toContain("DC08-008");
    expect(game.snapshot().badges).toContain("ACH-EXP-07");
  });
});
