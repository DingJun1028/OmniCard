import { describe, expect, it } from "vitest";
import { pickEnemyMove } from "../src/combat.js";
import { OmniCardGame } from "../src/engine.js";

describe("pickEnemyMove", () => {
  it("steady always attacks with base power", () => {
    for (let count = 1; count <= 5; count++) {
      expect(pickEnemyMove("steady", count, 3)).toEqual({ kind: "attack", amount: 3 });
    }
  });

  it("aggressive escalates and occasionally lands a heavy blow", () => {
    expect(pickEnemyMove("aggressive", 1, 3)).toEqual({ kind: "attack", amount: 3 });
    expect(pickEnemyMove("aggressive", 2, 3)).toEqual({ kind: "attack", amount: 4 });
    expect(pickEnemyMove("aggressive", 3, 3)).toEqual({ kind: "heavy", amount: 6 });
    expect(pickEnemyMove("aggressive", 4, 3)).toEqual({ kind: "attack", amount: 5 });
    expect(pickEnemyMove("aggressive", 6, 3)).toEqual({ kind: "heavy", amount: 6 });
  });

  it("boss cycles attack -> heavy -> heal -> curse", () => {
    expect(pickEnemyMove("boss", 1, 2)).toEqual({ kind: "attack", amount: 2 });
    expect(pickEnemyMove("boss", 2, 2)).toEqual({ kind: "heavy", amount: 4 });
    expect(pickEnemyMove("boss", 3, 2)).toEqual({ kind: "heal", amount: 5 });
    expect(pickEnemyMove("boss", 4, 2)).toEqual({ kind: "curse", amount: 2 });
    expect(pickEnemyMove("boss", 5, 2)).toEqual({ kind: "attack", amount: 2 });
  });
});

function gameWith(options?: ConstructorParameters<typeof OmniCardGame>[0]) {
  return new OmniCardGame({
    startingMana: 5,
    maxMana: 5,
    startingHand: ["DC03-001"],
    handSize: 0,
    deckSize: 4,
    deckSeed: 1,
    enemyAttackPower: 3,
    enemyAttackEveryTurns: 1,
    ...options
  });
}

describe("enemy AI in engine", () => {
  it("steady behavior keeps the classic fixed attack", () => {
    const game = gameWith();
    game.startTurn();
    expect(game.snapshot().hp).toBe(27);
    game.startTurn();
    expect(game.snapshot().hp).toBe(24);
  });

  it("aggressive behavior escalates damage over attack count", () => {
    const game = gameWith({ enemyBehavior: "aggressive" });
    game.startTurn();
    expect(game.snapshot().hp).toBe(27);
    game.startTurn();
    expect(game.snapshot().hp).toBe(23);
    game.startTurn();
    expect(game.snapshot().hp).toBe(17);
    expect(game.eventLog.some((line) => line.includes("敵方重擊"))).toBe(true);
  });

  it("boss behavior cycles moves including self-heal and curse", () => {
    const game = gameWith({ enemyBehavior: "boss", enemyAttackPower: 2 });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-001", [1]);
    expect(game.snapshot().enemyHp).toBe(28);
    expect(game.snapshot().hp).toBe(28);

    game.startTurn();
    expect(game.snapshot().hp).toBe(24);

    game.startTurn();
    const afterHeal = game.snapshot();
    expect(afterHeal.enemyHp).toBe(30);
    expect(afterHeal.hp).toBe(24);

    game.startTurn();
    const afterCurse = game.snapshot();
    expect(afterCurse.hp).toBe(22);
    expect(afterCurse.imbalance).toBeCloseTo(0.1);
    expect(game.eventLog.some((line) => line.includes("詛咒"))).toBe(true);
  });

  it("heal move never exceeds the enemy max hp", () => {
    const game = gameWith({ enemyBehavior: "boss", enemyAttackPower: 2, enemyHp: 30 });
    game.startTurn();
    game.startTurn();
    game.startTurn();
    game.startTurn();
    expect(game.snapshot().enemyHp).toBeLessThanOrEqual(30);
  });
});
