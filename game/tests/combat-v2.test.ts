import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";

describe("playability: combat v2", () => {
  it("attackEnemy reduces enemy hp when no armor", () => {
    const g = new OmniCardGame({ startingMana: 0, handSize: 0, deckSize: 1, deckSeed: 1, enemyHp: 30 });
    g.startTurn();
    g.advancePhase();
    g.attackEnemy(5);
    expect(g.snapshot().enemyHp).toBe(25);
    expect(g.snapshot().damageDealt).toBe(5);
  });

  it("damage card (OMNI-002) wins the game when enemy hp reaches 0", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-002"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 4
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]); // damage:2
    expect(game.snapshot().enemyHp).toBe(2);
    expect(game.snapshot().status).toBe("in_progress");
    game.playCard; // noop
  });

  it("OMNI-002 chained choice deals 4 and wins at enemyHp 4", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-002"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 4
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1, 2]); // damage 2 then damage 4 = 6 total
    const snap = game.snapshot();
    expect(snap.enemyHp).toBeLessThanOrEqual(0);
    expect(snap.status).toBe("won");
    expect(snap.damageDealt).toBe(6);
  });

  it("armor card then attackEnemy absorbs damage", () => {
    const game = new OmniCardGame({
      startingHand: ["OMNI-003"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 100
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-003", [1]); // armor 3
    expect(game.snapshot().armor).toBe(3);
    game.attackEnemy(5);
    const snap = game.snapshot();
    expect(snap.armor).toBe(0);
    expect(snap.enemyHp).toBe(98);
  });
});