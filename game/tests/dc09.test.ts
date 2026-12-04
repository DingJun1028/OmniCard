import { describe, expect, it } from "vitest";
import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC09_CARDS } from "../src/dc09-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC09 ember harbor card pack", () => {
  it("registers 9 DC09 cards in ALL_CARDS with expected rarities", () => {
    expect(DC09_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC09_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC09-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC09-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC09-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC09-009")?.rarity).toBe(RARITY_ORDER[3]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC09_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("shatter overflows to hp when the enemy has no armor", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 501,
      startingMana: 9,
      startingHand: ["DC09-003"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    const hpBefore = game.snapshot().enemyHp;
    game.playCard("DC09-003", [1]); // shatter:4, armor 0 -> 4 overflow
    expect(game.snapshot().enemyArmor).toBe(0);
    expect(game.snapshot().enemyHp).toBeLessThanOrEqual(hpBefore - 4);
  });

  it("shatter only strips armor when shatter value does not exceed it", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 502,
      startingMana: 9,
      startingHand: ["DC09-001"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: ["shield:5"], enemyHp: 40, enemyAttackPower: 0, startingHp: 30, maxTurns: 0 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.advancePhase(); // ENEMY: shield +5
    expect(game.snapshot().enemyArmor).toBe(5);
    game.advancePhase(); // BATTLE: attackEnemy(6) is absorbed by shield, proving shield works
    game.attackEnemy(6);
    expect(game.snapshot().enemyArmor).toBe(0); // 5 absorbed, 1 went to hp
    expect(game.snapshot().enemyHp).toBe(39);
    // now a shatter:2 card with 0 armor deals 2 overflow
    game.startTurn();
    game.advancePhase(); // MAIN
    const hpBefore = game.snapshot().enemyHp;
    game.playCard("DC09-001", [1, 2]); // damage:3 then shatter:2, armor 0 -> 2 overflow
    expect(game.snapshot().enemyHp).toBe(hpBefore - 5);
  });

  it("execute kills when enemy hp is at or below threshold", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 503,
      startingMana: 9,
      startingHand: ["DC09-004"],
      config: { enemyHp: 30, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.attackEnemy(21); // 30 -> 9, 9/30 = 0.3 <= 0.3
    expect(game.snapshot().enemyHp).toBe(9);
    game.playCard("DC09-004", [1]); // execute:0.3 triggers
    expect(game.snapshot().enemyHp).toBe(0);
    expect(game.snapshot().status).toBe("won");
  });

  it("execute does not fire above threshold", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 504,
      startingMana: 9,
      startingHand: ["DC09-004"],
      config: { enemyHp: 30, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.attackEnemy(10); // 30 -> 20, 20/30 = 0.67 > 0.3
    game.playCard("DC09-004", [1]);
    expect(game.snapshot().enemyHp).toBe(20);
    expect(game.snapshot().status).toBe("in_progress");
  });

  it("burn detonates at the start of the next turn", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 505,
      startingMana: 9,
      startingHand: ["DC09-002"],
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const before = game.snapshot().enemyHp;
    game.playCard("DC09-002", [1, 2]); // burn:3 + burn:2 = 5 pending
    expect(game.snapshot().enemyHp).toBe(before); // not yet
    game.startTurn(); // turn 2 begins -> burn explodes
    expect(game.snapshot().enemyHp).toBe(before - 5);
  });

  it("awards ACH-DC09-ALL when all 9 DC09 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 506,
      currency: 0,
      collection: DC09_CARDS.map((c) => c.cardId)
    });
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC09-ALL");
  });

  it("EXP-08 ultimate expedition rewards DC09-009 + badge ACH-EXP-08", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 507,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 40, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp8 = game.availableExpeditions().find((d) => d.id === "EXP-08");
    expect(exp8).toBeDefined();
    expect(exp8?.reward.card).toBe("DC09-009");
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.startExpedition("EXP-08", "BASIC-001");
    let guard = 0;
    while (game.expedition !== null && guard < 40) {
      if (game.status === "in_progress") {
        game.endTurn();
      } else {
        game.startTurn();
      }
      guard += 1;
    }
    expect(game.expedition).toBeNull();
    expect(game.snapshot().collection).toContain("DC09-009");
    expect(game.snapshot().badges).toContain("ACH-EXP-08");
  });
});
