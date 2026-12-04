import { describe, expect, it } from "vitest";
import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC10_CARDS } from "../src/dc10-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC10 rime hollow card pack", () => {
  it("registers 9 DC10 cards in ALL_CARDS with expected rarities", () => {
    expect(DC10_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC10_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC10-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC10-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC10-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC10-009")?.rarity).toBe(RARITY_ORDER[3]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC10_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("ward absorbs enemy damage before armor", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 601,
      startingMana: 9,
      startingHand: ["DC10-002"],
      enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack:6"], enemyHp: 40, enemyAttackPower: 6, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC10-002", [1]); // ward:3
    game.advancePhase(); // ENEMY attack 6 -> ward absorbs 3, remaining 3 to hp
    expect(game.snapshot().hp).toBe(27);
  });

  it("freeze skips the enemy attack entirely", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 602,
      startingMana: 9,
      startingHand: ["DC10-004"],
      enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack:6"], enemyHp: 40, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC10-004", [1]); // freeze:1
    const hpBefore = game.snapshot().hp;
    game.advancePhase(); // ENEMY: frozen, attack skipped
    expect(game.snapshot().hp).toBe(hpBefore);
    // next turn freeze consumed, attack lands
    game.startTurn();
    game.advancePhase(); // MAIN
    game.advancePhase(); // ENEMY attack lands
    expect(game.snapshot().hp).toBeLessThan(hpBefore);
  });

  it("chill permanently reduces enemy attack power (floor 1)", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 603,
      startingMana: 9,
      startingHand: ["DC10-001", "DC10-003"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 40, enemyAttackPower: 4, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC10-001", [1, 2]); // damage:3, chill:2 -> power 4->2
    game.playCard("DC10-003", [1]); // chill:1 -> power 2->1 (floor)
    const game2 = game as unknown as { enemyAttackPower: number };
    expect(game2.enemyAttackPower).toBe(1);
  });

  it("ward and freeze persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 604,
      startingMana: 9,
      startingHand: ["DC10-005"],
      config: { enemyHp: 40, enemyAttackPower: 5, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC10-005", [1]); // freeze:1, chill:2
    const json = game.toJSON();
    const restored = OmniCardGame.fromJSON(json);
    const g = restored as unknown as { pendingWard: number; pendingFreeze: number; enemyAttackPower: number };
    expect(g.pendingFreeze).toBe(1);
    expect(g.pendingWard).toBe(0);
    expect(g.enemyAttackPower).toBe(3); // 5 default - 2 chill
  });

  it("awards ACH-DC10-ALL when all 9 DC10 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 605,
      currency: 0,
      collection: DC10_CARDS.map((c) => c.cardId)
    });
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC10-ALL");
  });

  it("EXP-09 ultimate expedition rewards DC10-009 + badge ACH-EXP-09", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 606,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 40, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp9 = game.availableExpeditions().find((d) => d.id === "EXP-09");
    expect(exp9).toBeDefined();
    expect(exp9?.reward.card).toBe("DC10-009");
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.startExpedition("EXP-09", "BASIC-001");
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
    expect(game.snapshot().collection).toContain("DC10-009");
    expect(game.snapshot().badges).toContain("ACH-EXP-09");
  });
});
