import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC16_CARDS } from "../src/dc16-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC16 stormspire card pack", () => {
  it("registers 9 DC16 cards in ALL_CARDS with expected rarities", () => {
    expect(DC16_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC16_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC16-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC16-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC16-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC16-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC16_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("gust draws cards at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 10,
      deckSeed: 910,
      startingMana: 9,
      startingHand: ["DC16-001", "DC16-003"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN (turn 1 field 橙; DC16-001黃/003藍, no bonus)
    game.playCard("DC16-001", [1]); // gust:2
    game.playCard("DC16-003", [1]); // gust:3
    const g = game as unknown as { pendingGust: number };
    expect(g.pendingGust).toBe(5);
    const handBefore = game.snapshot().hand.length;
    game.endTurn();
    expect(game.snapshot().hand.length).toBe(handBefore + 5);
    expect(g.pendingGust).toBe(0);
  });

  it("gale blocks enemy attack damage per stack and consumes", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 911,
      startingMana: 9,
      startingHand: ["DC16-002"],
      enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack"], enemyHp: 60, enemyAttackPower: 5, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC16-002", [1]); // gale:2 (青)
    const g = game as unknown as { pendingGale: number };
    expect(g.pendingGale).toBe(2);
    const hpBefore = game.snapshot().hp;
    while (game.snapshot().phase !== "END" && game.snapshot().status === "in_progress") {
      game.advancePhase(); // 走到 ENEMY 相位時觸發敵方攻擊 5，被狂風抵擋 2 -> 只受 3
    }
    expect(game.snapshot().hp).toBe(hpBefore - 3);
    expect(g.pendingGale).toBe(0);
  });

  it("tempest consumes all gale stacks, each adding 2 damage", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 912,
      startingMana: 9,
      startingHand: ["DC16-002", "DC16-006"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC16-002", [1]); // gale:2 (青)
    const g = game as unknown as { pendingGale: number };
    expect(g.pendingGale).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC16-006", [1]); // tempest:3 -> 3 + 2*2 = 7 (黑)
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 7);
    expect(g.pendingGale).toBe(0);
  });

  it("persists pendingGust/pendingGale across save/load", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 913,
      startingMana: 9,
      startingHand: ["DC16-001", "DC16-002"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC16-001", [1]); // gust:2
    game.playCard("DC16-002", [1]); // gale:2
    const restored = OmniCardGame.fromJSON(game.toJSON());
    const g = restored as unknown as { pendingGust: number; pendingGale: number };
    expect(g.pendingGust).toBe(2);
    expect(g.pendingGale).toBe(2);
  });
});
