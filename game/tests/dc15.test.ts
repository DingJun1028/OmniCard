import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { DC15_CARDS } from "../src/dc15-cards.js";
import { RARITY_ORDER } from "../src/gacha.js";
import { spiritAuditCard } from "../src/omni-spirit.js";

describe("DC15 hexvault card pack", () => {
  it("registers 9 DC15 cards in ALL_CARDS with expected rarities", () => {
    expect(DC15_CARDS).toHaveLength(9);
    const ids = ALL_CARDS.map((c) => c.cardId);
    for (const c of DC15_CARDS) {
      expect(ids).toContain(c.cardId);
      expect(findCardDefAny(c.cardId)?.cardId).toBe(c.cardId);
    }
    expect(findCardDefAny("DC15-001")?.rarity).toBe(RARITY_ORDER[0]);
    expect(findCardDefAny("DC15-004")?.rarity).toBe(RARITY_ORDER[1]);
    expect(findCardDefAny("DC15-006")?.rarity).toBe(RARITY_ORDER[2]);
    expect(findCardDefAny("DC15-009")?.rarity).toBe(RARITY_ORDER[4]);
  });

  it("passes spirit audit (choice trees valid, incl. parent chain)", () => {
    for (const c of DC15_CARDS) {
      expect(spiritAuditCard(c.cardId)).toEqual([]);
    }
  });

  it("curse deals damage at end of turn but keeps stacks (persistent)", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 906,
      startingMana: 9,
      startingHand: ["DC15-001", "DC15-003"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase(); // MAIN (turn 1 field = 橙; DC15 cards are 紫/綠, no color bonus)
    game.playCard("DC15-001", [1]); // curse:2
    game.playCard("DC15-003", [1]); // curse:3
    const g = game as unknown as { pendingCurse: number };
    expect(g.pendingCurse).toBe(5);
    const enemyBefore = game.snapshot().enemyHp;
    game.endTurn();
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 5);
    expect(g.pendingCurse).toBe(5); // 層數保留
  });

  it("soul heals at end of turn and clears", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 907,
      startingMana: 9,
      startingHand: ["DC15-002", "DC15-005"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 20 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC15-002", [1]); // soul:2 (青)
    game.playCard("DC15-005", [1]); // soul:3 (藍)
    const g = game as unknown as { pendingSoul: number };
    expect(g.pendingSoul).toBe(5);
    const hpBefore = game.snapshot().hp;
    game.endTurn();
    expect(game.snapshot().hp).toBe(hpBefore + 5);
    expect(g.pendingSoul).toBe(0);
  });

  it("hex consumes all curse stacks, each adding 2 damage", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 908,
      startingMana: 9,
      startingHand: ["DC15-001", "DC15-006"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC15-001", [1]); // curse:2 (紫，無場域加成)
    const g = game as unknown as { pendingCurse: number };
    expect(g.pendingCurse).toBe(2);
    const enemyBefore = game.snapshot().enemyHp;
    game.playCard("DC15-006", [1]); // hex:3 -> 3 + 2*2 = 7 (黑)
    expect(game.snapshot().enemyHp).toBe(enemyBefore - 7);
    expect(g.pendingCurse).toBe(0);
  });

  it("persists pendingCurse/pendingSoul across save/load", () => {
    const game = new OmniCardGame({
      handSize: 3,
      deckSize: 6,
      deckSeed: 909,
      startingMana: 9,
      startingHand: ["DC15-001", "DC15-002"],
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: [], enemyHp: 60, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC15-001", [1]); // curse:2
    game.playCard("DC15-002", [1]); // soul:2
    const restored = OmniCardGame.fromJSON(game.toJSON());
    const g = restored as unknown as { pendingCurse: number; pendingSoul: number };
    expect(g.pendingCurse).toBe(2);
    expect(g.pendingSoul).toBe(2);
  });
});
