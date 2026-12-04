import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC13_CARDS } from "../src/dc13-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC13 glassmere card pack", () => {
  it("registers 9 DC13 cards in ALL_CARDS with expected rarities", () => {
    expect(DC13_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC13_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC13-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC13-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC13-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC13-009")?.rarity).toBe(RARITY_ORDER[3]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC13_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("mirror deals 1 bonus damage per stack on each card played and consumes a stack", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 901,
      startingMana: 9,
      startingHand: ["DC13-002", "DC13-001", "DC13-001"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC13-002", [1]); // mirror:3，設鏡的那張卡自己也消耗 1 層
    const g = game as unknown as { pendingMirror: number };
    expect(g.pendingMirror).toBe(2);
    const dealtBefore = game.snapshot().damageDealt;
    game.playCard("DC13-001", [1, 2]); // root tide + damage:2（同色可能 +1）+ mirror bonus 1
    const dealtAfter2 = game.snapshot().damageDealt;
    expect(dealtAfter2 - dealtBefore).toBeGreaterThanOrEqual(3); // 至少 2 傷害 + 1 鏡傷
    expect(g.pendingMirror).toBe(1);
    game.playCard("DC13-001", [1, 2]); // 再消耗 1 層
    expect(g.pendingMirror).toBe(0);
  });

  it("tide draws one card per stack at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 10,
      deckSeed: 902,
      startingMana: 9,
      startingHand: ["DC13-001"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC13-001", [1]); // tide:2
    const g = game as unknown as { pendingTide: number };
    const tideValue = g.pendingTide; // 場域同色 +1 可能加成
    const handBefore = game.snapshot().hand.length;
    game.endTurn();
    expect(game.snapshot().hand.length).toBe(handBefore + tideValue);
    expect(g.pendingTide).toBe(0);
  });

  it("veil blocks 1 damage per stack on each enemy attack and consumes a stack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 903,
      startingMana: 9,
      startingHand: ["DC13-003"],
      enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack:4"], enemyHp: 40, enemyAttackPower: 4, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC13-003", [1]); // veil:3
    const g = game as unknown as { pendingVeil: number };
    expect(g.pendingVeil).toBe(3);
    const hpBefore = game.snapshot().hp;
    game.advancePhase(); // ENEMY attack: veil blocks 3, takes 1
    expect(game.snapshot().hp).toBe(hpBefore - 1);
    expect(g.pendingVeil).toBe(0);
  });

  it("tide/mirror/veil persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 904,
      startingMana: 9,
      startingHand: ["DC13-005", "DC13-001"],
      config: { enemyHp: 40, enemyAttackPower: 5, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC13-005", [1, 2]); // damage:2, mirror:2 then veil:2
    game.playCard("DC13-001", [1]); // tide:2
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingTide: number;
      pendingMirror: number;
      pendingVeil: number;
    };
    expect(restored.pendingTide).toBe(3); // DC13-001 橙 + 場域同色 +1
    expect(restored.pendingMirror).toBe(0); // mirror:2，設鏡的卡自己與第二張各消耗 1 層
    expect(restored.pendingVeil).toBe(2);
  });

  it("awards ACH-DC13-ALL when all 9 DC13 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 905,
      currency: 0,
      collection: DC13_CARDS.map((c) => c.cardId)
    });
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC13-ALL");
  });

  it("EXP-12 ultimate expedition rewards DC13-009 + badge ACH-EXP-12", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 906,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 60, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp12 = game.availableExpeditions().find((d) => d.id === "EXP-12");
    expect(exp12).toBeDefined();
    expect(exp12?.reward.card).toBe("DC13-009");
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.startExpedition("EXP-12", "BASIC-001");
    let guard = 0;
    while (game.expedition !== null && guard < 60) {
      if (game.status === "in_progress") {
        game.endTurn();
      } else {
        game.startTurn();
      }
      guard += 1;
    }
    expect(game.expedition).toBeNull();
    expect(game.snapshot().collection).toContain("DC13-009");
    expect(game.snapshot().badges).toContain("ACH-EXP-12");
  });
});
