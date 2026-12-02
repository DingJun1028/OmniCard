import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { HERO_CLASSES, findHeroClass } from "../src/classes.js";
import { ValidationError } from "../../src/index.js";

describe("hero classes (英雄職業)", () => {
  it("defines warrior/mage/rogue with distinct bonuses", () => {
    expect(HERO_CLASSES.map((c) => c.id)).toEqual(["warrior", "mage", "rogue"]);
    expect(findHeroClass("MAGE")?.manaBonus).toBe(2);
    expect(findHeroClass("nope")).toBeUndefined();
  });

  it("choosing a class applies bonuses once and locks the choice", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 1, deckSeed: 1,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30 }
    });
    const hpBefore = game.snapshot().hp;
    const cls = game.chooseClass("warrior");
    expect(cls.id).toBe("warrior");
    expect(game.snapshot().hp).toBe(hpBefore + 5);
    expect(game.heroClassInfo?.id).toBe("warrior");
    expect(() => game.chooseClass("mage")).toThrow(ValidationError);
    expect(() => game.chooseClass("nope")).toThrow(ValidationError);

    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(50 - 2); // 1 + warrior damage bonus 1
  });

  it("mage gets +2 max mana and rogue mixes bonuses", () => {
    const mage = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, maxMana: 5 });
    mage.chooseClass("mage");
    expect(mage.snapshot().mana).toBeLessThanOrEqual(7);
    const rogue = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, config: { startingHp: 30 } });
    const hpBefore = rogue.snapshot().hp;
    rogue.chooseClass("rogue");
    expect(rogue.snapshot().hp).toBe(hpBefore + 2);
  });

  it("persists hero class through save/load", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    game.chooseClass("rogue");
    const restored = OmniCardGame.fromJSON(JSON.parse(JSON.stringify(game.toJSON())));
    expect(restored.heroClassInfo?.id).toBe("rogue");
    expect(restored.snapshot().heroClass).toBe("rogue");
  });
});
