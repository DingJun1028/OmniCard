import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC14_CARDS } from "../src/dc14-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC14 meteorvale card pack", () => {
  it("registers 9 DC14 cards in ALL_CARDS with expected rarities", () => {
    expect(DC14_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC14_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC14-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC14-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC14-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC14-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC14_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("meteor deals its stacks as damage at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 902,
      startingMana: 9,
      startingHand: ["DC14-001", "DC14-008"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN
    game.playCard("DC14-001", [1]); // meteor:2 (赤，回合1場域橙，無加成)
    game.playCard("DC14-008", [1]); // meteor:1 (青)
    const g = game as unknown as { pendingMeteor: number };
    expect(g.pendingMeteor).toBe(3);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    const snap = game.snapshot();
    expect(snap.enemyHp).toBe(enemyBefore - 3);
    expect(g.pendingMeteor).toBe(0);
  });

  it("charge restores mana at end of turn (capped at maxMana) and clears", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 903,
      startingMana: 9,
      maxMana: 10,
      startingHand: ["DC14-002", "DC14-005"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC14-002", [1]); // charge:2, cost 1 -> mana 8
    game.playCard("DC14-005", [1]); // charge:3, cost 3 -> mana 5
    const g = game as unknown as { pendingCharge: number };
    const charge = g.pendingCharge;
    expect(charge).toBeGreaterThan(0);
    const manaBefore = game.snapshot().mana;
    game.endTurn();
    const snap = game.snapshot();
    expect(snap.mana).toBeGreaterThan(manaBefore);
    expect(snap.mana).toBeLessThanOrEqual(manaBefore + charge);
    expect(g.pendingCharge).toBe(0);
  });

  it("nova consumes all meteor stacks, each adding 2 damage", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 904,
      startingMana: 9,
      startingHand: ["DC14-001", "DC14-006"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC14-001", [1]); // meteor:2 (赤，無場域加成)
    const g = game as unknown as { pendingMeteor: number };
    expect(g.pendingMeteor).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC14-006", [1]); // nova:3 -> 3 + 2*2 = 7 (黑，無場域加成)
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 7);
    expect(g.pendingMeteor).toBe(0);
  });

  it("persists pendingMeteor/pendingCharge across save/load", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 905,
      startingMana: 9,
      startingHand: ["DC14-001", "DC14-002"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC14-001", [1]); // meteor:2
    game.playCard("DC14-002", [1]); // charge:2
    const restored = OmniCardGame.fromJSON(game.toJSON());
    const g = restored as unknown as { pendingMeteor: number; pendingCharge: number };
    expect(g.pendingMeteor).toBe(2);
    expect(g.pendingCharge).toBe(2);
  });
});
