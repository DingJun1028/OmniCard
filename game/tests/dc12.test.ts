import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC12_CARDS } from "../src/dc12-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC12 gloomfen card pack", () => {
  it("registers 9 DC12 cards in ALL_CARDS with expected rarities", () => {
    expect(DC12_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC12_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC12-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC12-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC12-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC12-009")?.rarity).toBe(RARITY_ORDER[3]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC12_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("spore poisons the enemy for 1 and consumes a stack on each enemy attack", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 801,
      startingMana: 9,
      startingHand: ["DC12-002"],
      enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack:2"], enemyHp: 40, enemyAttackPower: 2, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC12-002", [1]); // spore:3
    const enemyBefore = game.snapshot().enemyHp;
    game.advancePhase(); // ENEMY attack: spore shock 1
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 1);
    const g = game as unknown as { pendingSpore: number };
    expect(g.pendingSpore).toBe(2);
    game.startTurn();
    game.advancePhase(); // MAIN
    game.advancePhase(); // ENEMY attack: spore shock again
    expect(g.pendingSpore).toBe(1);
  });

  it("bloom heals at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 802,
      startingMana: 9,
      startingHand: ["DC12-001"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC12-001", [1]); // bloom:2
    const g = game as unknown as { pendingBloom: number };
    const bloomValue = g.pendingBloom; // 場域同色 +1 可能加成
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + bloomValue);
    expect(g.pendingBloom).toBe(0);
  });

  it("root draws a card for each of the next N cards played", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 10,
      deckSeed: 803,
      startingMana: 9,
      startingHand: ["DC12-003", "DC12-001", "DC12-001"],
      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC12-003", [1]); // root:3, same card consumes 1
    const g = game as unknown as { pendingRoot: number };
    expect(g.pendingRoot).toBe(2);
    const handAfterFirst = game.snapshot().hand.length;
    game.playCard("DC12-001", [1]); // root consumes 1 and draws 1
    expect(g.pendingRoot).toBe(1);
    expect(game.snapshot().hand.length).toBe(handAfterFirst); // played 1, drew 1
  });

  it("bloom/spore/root persist through toJSON/fromJSON round-trip", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 6,
      deckSeed: 804,
      startingMana: 9,
      startingHand: ["DC12-005", "DC12-001"],
      config: { enemyHp: 40, enemyAttackPower: 5, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC12-005", [1, 2]); // damage:3, spore:2 then root:2
    game.playCard("DC12-001", [1]); // bloom:2
    const restored = OmniCardGame.fromJSON(game.toJSON()) as unknown as {
      pendingBloom: number;
      pendingSpore: number;
      pendingRoot: number;
    };
    expect(restored.pendingBloom).toBe(3); // DC12-001 橙 + 場域同色 +1
    expect(restored.pendingSpore).toBe(2);
    expect(restored.pendingRoot).toBe(0); // root:2，第一張設 root 的卡與第二張各消耗 1 層
  });

  it("awards ACH-DC12-ALL when all 9 DC12 cards are collected", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 805,
      currency: 0,
      collection: DC12_CARDS.map((c) => c.cardId)
    });
    game.completeQuest("NEWBIE-001");
    expect(game.snapshot().badges).toContain("ACH-DC12-ALL");
  });

  it("EXP-11 ultimate expedition rewards DC12-009 + badge ACH-EXP-11", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 806,
      startingMana: 9,
      currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 60, proficiencyRankThresholds: [0, 0, 0, 0, 0] }
    });
    const exp11 = game.availableExpeditions().find((d) => d.id === "EXP-11");
    expect(exp11).toBeDefined();
    expect(exp11?.reward.card).toBe("DC12-009");
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.startExpedition("EXP-11", "BASIC-001");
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
    expect(game.snapshot().collection).toContain("DC12-009");
    expect(game.snapshot().badges).toContain("ACH-EXP-11");
  });
});
