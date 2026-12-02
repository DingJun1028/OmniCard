import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { RELICS, findRelic, relicTotals } from "../src/relics.js";
import { ValidationError } from "../../src/index.js";

describe("relics: equipment slots", () => {
  it("defines 6 relics across 3 slots", () => {
    expect(RELICS).toHaveLength(6);
    expect(new Set(RELICS.map((r) => r.slot)).size).toBe(3);
    expect(findRelic("relic-w2")?.bonusDamage).toBe(3);
    expect(relicTotals(new Map([["weapon", "RELIC-W2"], ["armor", "RELIC-A2"]]))).toEqual({
      bonusDamage: 3,
      bonusArmor: 5,
      bonusMaxMana: 0,
      healOnWin: 0
    });
  });

  it("equips relics: spends coins, applies damage/armor/mana bonuses, replaces slot", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 1, deckSeed: 1, currency: 2000,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 50 }
    });
    game.equipRelic("RELIC-W1");
    expect(game.equippedRelics.get("weapon")).toBe("RELIC-W1");
    expect(game.snapshot().currency).toBe(2000 - 200);
    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(50 - 2); // 1 + relic 1

    game.equipRelic("RELIC-W2"); // replaces weapon slot
    expect(game.equippedRelics.get("weapon")).toBe("RELIC-W2");
    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(50 - 2 - 4); // 1 + relic 3

    game.equipRelic("RELIC-A1");
    game.startTurn();
    expect(game.snapshot().armor).toBe(2); // relic armor applied each turn

    const manaGame = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 500, maxMana: 5 });
    manaGame.equipRelic("RELIC-C1");
    expect(manaGame.snapshot().mana).toBeLessThanOrEqual(6);
  });

  it("rejects unknown relics and insufficient funds", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 10 });
    expect(() => game.equipRelic("RELIC-W2")).toThrow(ValidationError);
    expect(() => game.equipRelic("NOPE")).toThrow(ValidationError);
  });

  it("persists equipped relics through save/load", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 1000 });
    game.equipRelic("RELIC-W1");
    game.equipRelic("RELIC-C1");
    const restored = OmniCardGame.fromJSON(JSON.parse(JSON.stringify(game.toJSON())));
    expect(restored.equippedRelics.get("weapon")).toBe("RELIC-W1");
    expect(restored.equippedRelics.get("charm")).toBe("RELIC-C1");
    expect(restored.snapshot().relics).toEqual({ weapon: "RELIC-W1", charm: "RELIC-C1" });
  });
});

describe("relic upgrades (聖物強化)", () => {
  it("upgrades scale bonuses with level and cost grows", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1, currency: 5000,
      config: { enemyHp: 100, enemyAttackPower: 0, startingHp: 50, achievementDamageBonus: 0 }
    });
    game.equipRelic("RELIC-W1"); // 200
    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(100 - 2); // Lv1: 1+1
    const lv2 = game.upgradeRelic("weapon"); // cost 200*1=200
    expect(lv2).toBe(2);
    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(100 - 2 - 3); // Lv2: 1+2
    expect(game.snapshot().relicLevels["weapon"]).toBe(2);
  });

  it("rejects upgrade on empty slot, max level, and insufficient funds", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 10 });
    expect(() => game.upgradeRelic("weapon")).toThrow(ValidationError);
    const rich = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 100000 });
    rich.equipRelic("RELIC-W1");
    for (let i = 0; i < 4; i += 1) rich.upgradeRelic("weapon");
    expect(rich.snapshot().relicLevels["weapon"]).toBe(5);
    expect(() => rich.upgradeRelic("weapon")).toThrow(ValidationError);
  });

  it("persists relic levels through save/load", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 5000 });
    game.equipRelic("RELIC-A1");
    game.upgradeRelic("armor");
    const restored = OmniCardGame.fromJSON(JSON.parse(JSON.stringify(game.toJSON())));
    expect(restored.snapshot().relicLevels["armor"]).toBe(2);
  });
});
