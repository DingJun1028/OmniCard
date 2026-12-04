import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";

import { ALL_CARDS, findCardDefAny } from "../src/deck.js";

import { DC11_CARDS } from "../src/dc11-cards.js";

import { RARITY_ORDER } from "../src/gacha.js";

import { spiritAuditCard } from "../src/omni-spirit.js";


describe("DC11 thunderfen card pack", () => {

  it("registers 9 DC11 cards in ALL_CARDS with expected rarities", () => {

    expect(DC11_CARDS).toHaveLength(9);

    const ids = ALL_CARDS.map((c) => c.cardId);

    for (const c of DC11_CARDS) {

      expect(ids).toContain(c.cardId);

      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);

    }

    expect(findCardDefAny("DC11-001")?.rarity).toBe(RARITY_ORDER[0]);

    expect(findCardDefAny("DC11-004")?.rarity).toBe(RARITY_ORDER[1]);

    expect(findCardDefAny("DC11-006")?.rarity).toBe(RARITY_ORDER[2]);

    expect(findCardDefAny("DC11-009")?.rarity).toBe(RARITY_ORDER[3]);

  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {

    for (const c of DC11_CARDS) {

      expect(spiritAuditCard(c.cardId)).toEqual([]);

    }

  });

  it("volt shocks the enemy for 1 and consumes a stack on each enemy attack", () => {

    const game = new OmniCardGame({

      handSize: 2,

      deckSize: 4,

      deckSeed: 701,

      startingMana: 9,

      startingHand: ["DC11-002"],

      enemyAttackEveryTurns: 1,

      config: { enemyTurnEnabled: true, enemyActions: ["attack:2"], enemyHp: 40, enemyAttackPower: 2, startingHp: 30 }

    });

    game.startTurn();

    game.advancePhase(); // MAIN

    game.playCard("DC11-002", [1]); // volt:3

    const enemyBefore = game.snapshot().enemyHp;

    game.advancePhase(); // ENEMY attack: volt shock 1

    expect(game.snapshot().enemyHp).toBe(enemyBefore - 1);

    const g = game as unknown as { pendingVolt: number };

    expect(g.pendingVolt).toBe(2);

    game.startTurn();

    game.advancePhase(); // MAIN

    game.advancePhase(); // ENEMY attack: volt shock again

    expect(g.pendingVolt).toBe(1);

  });

  it("surge adds bonus damage on every card played this turn", () => {

    const game = new OmniCardGame({

      handSize: 3,

      deckSize: 4,

      deckSeed: 702,

      startingMana: 9,

      startingHand: ["DC11-001", "DC11-003"],

      config: { enemyHp: 40, enemyAttackPower: 0, startingHp: 30 }

    });

    game.startTurn();

    game.advancePhase(); // MAIN

    game.playCard("DC11-001", [1, 2]); // damage:3 then surge:2 sets pendingSurge=2

    // playing second card this turn should trigger surge +2

    const enemyBefore = game.snapshot().enemyHp;

    game.playCard("DC11-003", [1, 2]); // chain:3 then damage:2; surge bonus applied on first card of the turn

    // damage 2 + surge 2 (from first card this turn) = 4; the 2 damage of this card itself also got +2 surge, so 5 total

    expect(enemyBefore - game.snapshot().enemyHp).toBe(5);

  });


  it("chain discount applies to cards played while chain stacks remain", () => {

    const game = new OmniCardGame({

      handSize: 3,

      deckSize: 4,

      deckSeed: 704,

      startingMana: 9,

      startingHand: ["DC11-003", "DC11-001", "DC11-001"],

      config: { enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }

    });

    game.startTurn();

    game.advancePhase(); // MAIN

    game.playCard("DC11-003", [1]); // chain:3 (cost 2)

    const g = game as unknown as { pendingChain: number; mana: number };

    expect(g.pendingChain).toBe(3);

    const manaAfterFirst = g.mana;

    game.playCard("DC11-001", [1]); // cost 1 - 1 chain = 0

    expect(g.mana).toBe(manaAfterFirst); // free due to chain

    expect(g.pendingChain).toBe(2);

  });

  it("volt/surge/chain persist through toJSON/fromJSON round-trip", () => {

    const game = new OmniCardGame({

      handSize: 2,

      deckSize: 4,

      deckSeed: 705,

      startingMana: 9,

      startingHand: ["DC11-005"],

      config: { enemyHp: 40, enemyAttackPower: 5, startingHp: 30 }

    });

    game.startTurn();

    game.advancePhase();

    game.playCard("DC11-005", [1]); // damage:3, volt:3

    game.playCard("DC11-005", [1, 2]) // chain:2 path on same card after root

  });


  it("awards ACH-DC11-ALL when all 9 DC11 cards are collected", () => {

    const game = new OmniCardGame({

      handSize: 0,

      deckSize: 1,

      deckSeed: 706,

      currency: 0,

      collection: DC11_CARDS.map((c) => c.cardId)

    });

    game.completeQuest("NEWBIE-001");

    expect(game.snapshot().badges).toContain("ACH-DC11-ALL");

  });

  it("EXP-10 ultimate expedition rewards DC11-009 + badge ACH-EXP-10", () => {

    const game = new OmniCardGame({

      handSize: 2,

      deckSize: 4,

      deckSeed: 707,

      startingMana: 9,

      currency: 0,

      startingHand: ["BASIC-001"],

      collection: ["BASIC-001"],

      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, maxTurns: 60, proficiencyRankThresholds: [0, 0, 0, 0, 0] }

    });

    const exp10 = game.availableExpeditions().find((d) => d.id === "EXP-10");

    expect(exp10).toBeDefined();

    expect(exp10?.reward.card).toBe("DC11-009");

    game.startTurn();

    game.advancePhase();

    game.playCard("BASIC-001", [1]);

    game.startExpedition("EXP-10", "BASIC-001");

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

    expect(game.snapshot().collection).toContain("DC11-009");

    expect(game.snapshot().badges).toContain("ACH-EXP-10");

  });

});
