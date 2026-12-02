import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { TALENTS, findTalent } from "../src/talents.js";
import { ValidationError } from "../../src/index.js";

describe("RPG cultivation: hero exp and levels", () => {
  it("grants hero exp on quest completion and levels up past thresholds", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 500 });
    expect(game.heroProgress).toEqual({ level: 1, exp: 0, next: 100 });
    game.completeQuest("NEWBIE-001"); // +20 exp
    expect(game.heroProgress.exp).toBe(20);
    game.grantHeroExp(80); // total 100 -> level 2
    expect(game.heroProgress.level).toBe(2);
    expect(game.heroProgress.exp).toBe(100);
    expect(game.heroProgress.next).toBe(300);
    expect(game.snapshot().currency).toBeGreaterThanOrEqual(500 + 50); // level-up bonus
  });

  it("grants hero exp on win", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 1, deckSeed: 1,
      config: { enemyHp: 1, enemyAttackPower: 0, startingHp: 50, heroExpPerWin: 50 }
    });
    game.attackEnemy(5);
    expect(game.status).toBe("won");
    expect(game.heroProgress.exp).toBe(50);
  });
});

describe("RPG cultivation: talent tree", () => {
  it("defines 4 talents with ranks and costs", () => {
    expect(TALENTS).toHaveLength(4);
    for (const t of TALENTS) {
      expect(t.maxRank).toBeGreaterThan(0);
      expect(t.costPerRank).toBeGreaterThan(0);
      expect(findTalent(t.id.toLowerCase())?.id).toBe(t.id);
    }
  });

  it("buys talents, applies effects, enforces max rank and funds", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 1000, startingHp: 30 });
    const hpBefore = game.snapshot().hp;
    game.buyTalent("TALENT-VITA");
    expect(game.talentRanks.get("TALENT-VITA")).toBe(1);
    expect(game.snapshot().hp).toBe(hpBefore + 3);
    expect(game.snapshot().currency).toBe(1000 - 150);

    const manaBefore = game.snapshot().mana;
    game.buyTalent("TALENT-MANA");
    expect(game.snapshot().mana).toBeLessThanOrEqual(manaBefore + 1);

    expect(() => game.buyTalent("NOPE")).toThrow(ValidationError);
    const poor = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 10 });
    expect(() => poor.buyTalent("TALENT-VITA")).toThrow(ValidationError);

    const maxed = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 10000 });
    for (let i = 0; i < 3; i += 1) maxed.buyTalent("TALENT-MERCHANT");
    expect(() => maxed.buyTalent("TALENT-MERCHANT")).toThrow(ValidationError);
  });

  it("merchant talent discounts gacha pulls and scholar boosts exp", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 3, currency: 1000 });
    game.buyTalent("TALENT-MERCHANT"); // 10% off
    game.gachaPull(1);
    expect(game.snapshot().currency).toBe(1000 - 200 - 90);

    const scholar = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 3, currency: 1000 });
    scholar.buyTalent("TALENT-SCHOLAR"); // +20% exp
    scholar.grantHeroExp(100);
    expect(scholar.heroProgress.exp).toBe(120);
  });

  it("persists hero progress and talents through save/load", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 500 });
    game.grantHeroExp(100);
    game.buyTalent("TALENT-VITA");
    const restored = OmniCardGame.fromJSON(JSON.parse(JSON.stringify(game.toJSON())));
    expect(restored.heroProgress.level).toBe(2);
    expect(restored.talentRanks.get("TALENT-VITA")).toBe(1);
    expect(restored.snapshot().heroLevel).toBe(2);
  });
});
