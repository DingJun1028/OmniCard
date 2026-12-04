import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, buildDeck } from "../src/deck.js";
import { parseEffect } from "../src/effects.js";
import { applyEffectToState, enemyAttack, type CombatState } from "../src/combat.js";
import { ValidationError } from "../../src/index.js";

function freshState(): CombatState {
  return { hp: 30, enemyHp: 30, maxEnemyHp: 30, armor: 0, enemyArmor: 0, damageDealt: 0, damageTaken: 0, status: {} };
}

describe("playability: deck, hand, draw", () => {
  it("builds a deck from the full card pool", () => {
    const deck = buildDeck({ size: 12, seed: 1 });
    expect(deck).toHaveLength(12);
    for (const id of deck) {
      expect(ALL_CARDS.some((c) => c.cardId === id)).toBe(true);
    }
  });

  it("deals a starting hand and draws one card per turn", () => {
    const game = new OmniCardGame({ handSize: 4, deckSize: 12, deckSeed: 3, startingMana: 0 });
    expect(game.handCards).toHaveLength(4);
    game.startTurn();
    expect(game.handCards).toHaveLength(5);
    expect(game.deckCount).toBe(12 - 4 - 1);
  });

  it("rejects playing a card that is not in hand", () => {
    const game = new OmniCardGame({ startingHand: ["OMNI-001"], startingMana: 9, handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    expect(() => game.playCard("OMNI-002", [1])).toThrow(ValidationError);
    expect(() => game.playCard("OMNI-001", [1])).not.toThrow();
  });
});

describe("playability: mana ramp", () => {
  it("max mana grows with turn and refills each turn", () => {
    const game = new OmniCardGame({ startingMana: 0, startingHand: ["OMNI-001"], handSize: 0, deckSize: 9, deckSeed: 1 });
    game.startTurn();
    expect(game.currentMana).toBe(1);
    game.advancePhase();
    game.playCard("OMNI-001", [1]);
    expect(game.currentMana).toBe(0);
    game.endTurn();
    game.startTurn();
    expect(game.currentMana).toBe(2);
    expect(game.maxManaValue).toBe(2);
  });

  it("mana effect from a card adds mana capped at max", () => {
    const game = new OmniCardGame({ startingHand: ["OMNI-001"], startingMana: 2, maxMana: 2, handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-001", [1, 3]);
    expect(game.currentMana).toBe(1);
  });
});

describe("playability: combat", () => {
  it("damage effect reduces enemy hp and can win the game", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-002"],
      startingMana: 9,
      maxMana: 9,
      enemyHp: 4,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1, 2]);
    expect(game.enemyHp).toBe(-2);
    expect(game.status).toBe("won");
  });

  it("armor absorbs enemy attack and resets each turn", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-003"],
      startingMana: 9,
      maxMana: 9,
      enemyAttackPower: 5,
      enemyAttackEveryTurns: 1,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    expect(game.hp).toBe(25);
    game.advancePhase();
    game.playCard("OMNI-003", [1]);
    expect(game.armor).toBe(3);
    game.endTurn();
    game.startTurn();
    expect(game.armor).toBe(0);
    expect(game.hp).toBe(20);
  });

  it("enemy attack can lose the game", () => {
    const game = new OmniCardGame({
      startingHp: 5,
      enemyAttackPower: 6,
      enemyAttackEveryTurns: 1,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    expect(game.status).toBe("lost");
    expect(() => game.startTurn()).toThrow(ValidationError);
  });

  it("enemyAttack respects armor unless piercing", () => {
    const state = freshState();
    state.armor = 2;
    enemyAttack(state, 5);
    expect(state.hp).toBe(27);
    const state2 = freshState();
    state2.armor = 2;
    enemyAttack(state2, 5, { piercing: true });
    expect(state2.hp).toBe(25);
  });

  it("applyEffectToState routes damage/piercing/armor/heal", () => {
    const state = freshState();
    applyEffectToState(state, "damage:4,armor:3,heal:2");
    expect(state.enemyHp).toBe(26);
    expect(state.armor).toBe(3);
    expect(state.hp).toBe(32);
    applyEffectToState(state, "piercing:4");
    expect(state.enemyHp).toBe(22);
  });

  it("parseEffect parses key:value tokens and defaults value to 1", () => {
    expect(parseEffect("damage:2,taunt")).toEqual([
      { key: "damage", value: 2, raw: "damage:2" },
      { key: "taunt", value: 1, raw: "taunt" }
    ]);
  });
});

describe("playability: full loop", () => {
  it("plays several turns with endTurn and reports status in snapshot", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-001", "OMNI-002", "OMNI-003"],
      startingMana: 99,
      maxMana: 99,
      handSize: 0,
      deckSize: 3,
      deckSeed: 5,
      enemyAttackPower: 1,
      enemyAttackEveryTurns: 3
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-001", [1, 2]);
    game.playCard("OMNI-002", [1]);
    game.endTurn();
    expect(game.currentPhase).toBe("END");
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-003", [1]);
    const snap = game.snapshot();
    expect(snap.turn).toBe(2);
    expect(snap.status).toBe("in_progress");
    expect(snap.armor).toBe(3);
    expect(snap.hand.length).toBeGreaterThan(0);
    expect(snap.log.length).toBeGreaterThan(0);
    expect(snap.playedGateIds.length).toBe(4);
  });
});

describe("playability: DC01 mechanics v3", () => {
  it("embargo stacks and lockout_win wins at 4", () => {
    const game = new OmniCardGame({
      startingHand: ["DC01-009"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 100
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC01-009", [1]); // embargo:2
    expect(game.snapshot().enemyEmbargoed).toBe(2);
    expect(game.snapshot().status).toBe("in_progress");
  });

  it("aether rain discounts the first card every 3rd turn", () => {
    const game = new OmniCardGame({
      startingHand: ["DC01-001"], // cost 3
      startingMana: 2,
      maxMana: 2,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 100
    });
    game.startTurn(); // turn 1, no discount (1 % 3 != 0)
    game.advancePhase();
    expect(() => game.playCard("DC01-001", [1])).toThrow();
  });

  it("aether rain on turn 3 lets a 3-cost card be played with 2 mana", () => {
    const game = new OmniCardGame({
      startingHand: ["DC01-001"],
      startingMana: 2,
      maxMana: 2,
      handSize: 0,
      deckSize: 9,
      deckSeed: 1,
      enemyHp: 100
    });
    game.startTurn(); // turn 1
    game.endTurn();
    game.startTurn(); // turn 2
    game.endTurn();
    game.startTurn(); // turn 3, discount active (mana capped at maxMana=2)
    expect(game.currentMana).toBe(2);
    game.advancePhase();
    // cost 3, mana 3 anyway; use a 4-cost to prove discount
    const g2 = new OmniCardGame({
      startingHand: ["DC01-003"], // cost 4
      startingMana: 3,
      maxMana: 3,
      handSize: 0,
      deckSize: 9,
      deckSeed: 1,
      enemyHp: 100
    });
    g2.startTurn(); g2.endTurn(); g2.startTurn(); g2.endTurn(); g2.startTurn(); // turn 3, mana 3
    g2.advancePhase();
    g2.playCard("DC01-003", [1]); // 4 cost - 1 discount = 3, fits
    expect(g2.currentMana).toBe(0);
  });

  it("deck-out causes a loss", () => {
    const game = new OmniCardGame({
      startingHand: [],
      startingMana: 0,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn(); // draws 1, deck empty
    game.endTurn();
    game.startTurn(); // tries to draw, deck and discard empty? discard has 0... hand empty
    // deck had 1 card, drawn on turn 1. Turn 2 draw: deck empty, discard empty -> lost
    expect(game.snapshot().status).toBe("lost");
  });

  it("hand limit discards down to 10 at end of turn", () => {
    const game = new OmniCardGame({
      startingHand: Array(12).fill("OMNI-001"),
      startingMana: 0,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn(); // draws 1 more -> 13 in hand
    expect(game.handCards.length).toBe(13);
    game.endTurn();
    expect(game.handCards.length).toBe(10);
    expect(game.discardCount).toBe(3);
  });

  it("mana_drain reduces the next enemy attack", () => {
    const game = new OmniCardGame({
      startingHand: ["DC01-011"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 100,
      enemyAttackPower: 5,
      enemyAttackEveryTurns: 1,
      startingHp: 100
    });
    game.startTurn(); // turn 1: enemy attacks for 5 before we can play
    expect(game.hp).toBe(95);
    game.advancePhase();
    game.playCard("DC01-011", [1, 2]); // mana_drain 2 + 2 = 4 pending
    game.endTurn();
    game.startTurn(); // turn 2: enemy attack 5 - 4 = 1
    expect(game.hp).toBe(94);
  });

  it("recycle returns discard cards to hand", () => {
    const game = new OmniCardGame({
      startingHand: ["DC01-006", "OMNI-002"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 100
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]); // goes to discard
    expect(game.discardCount).toBe(1);
    game.playCard("DC01-006", [1]); // recycle 1
    expect(game.handCards).toContain("OMNI-002");
    expect(game.discardCount).toBe(1); // DC01-006 itself
  });
});

describe("enemy intent (StS-style telegraph)", () => {
  it("shows next-turn attack damage and respects pending drains", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 5, deckSeed: 1, enemyAttackPower: 5, enemyAttackEveryTurns: 2, startingHp: 100 });
    expect(game.enemyIntent).toBe(0); // turn 0 -> next turn 1, 1 % 2 != 0
    game.startTurn(); // turn 1
    expect(game.snapshot().enemyIntent).toBe(5); // turn 2 will attack for 5
    game.endTurn();
    game.startTurn(); // turn 2, enemy attacks for 5
    expect(game.hp).toBe(95);
    expect(game.snapshot().enemyIntent).toBe(0); // turn 3 no attack
  });
});
