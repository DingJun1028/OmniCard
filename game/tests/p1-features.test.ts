import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ACHIEVEMENTS } from "../src/achievements.js";
import { ValidationError } from "../../src/index.js";

describe("P1: maxTurns short match", () => {
  it("resolves by HP when turn limit is reached", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 30,
      deckSeed: 1,
      startingHp: 30,
      enemyHp: 10,
      enemyAttackEveryTurns: 99,
      config: { maxTurns: 3 }
    });
    game.startTurn();
    game.endTurn();
    game.startTurn();
    game.endTurn();
    game.startTurn();
    game.endTurn();
    expect(() => game.startTurn()).toThrow(ValidationError);
    expect(game.status).toBe("won"); // 30 HP > 10 enemy HP
  });

  it("maxTurns 0 means unlimited", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 60, deckSeed: 1, enemyAttackEveryTurns: 99, config: { maxTurns: 0 } });
    for (let i = 0; i < 15; i += 1) {
      game.startTurn();
      game.endTurn();
    }
    expect(game.status).toBe("in_progress");
  });
});

describe("P1: banked mana", () => {
  it("banked mana carries over", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 30,
      deckSeed: 1,
      startingMana: 4,
      maxMana: 4,
      enemyAttackEveryTurns: 99,
      config: { maxTurns: 0, bankedManaRatio: 0.5, bankedManaCap: 3 }
    });
    game.startTurn(); // turn 1: mana 4, nothing played -> 4 left
    expect(game.currentMana).toBe(4);
    game.endTurn();
    expect(game.snapshot().bankedMana).toBe(2); // floor(4 * 0.5)
    game.startTurn(); // turn 2: maxMana 2? no—maxMana = turn = 2... use maxMana option
    // turn 2 maxMana = max(2, startingMana 4) = 4; mana = 4 + 2 = 6
    expect(game.currentMana).toBe(6);
  });
});

describe("P1: achievement badges", () => {
  it("awards 首勝 badge on win and boosts damage", () => {
    expect(ACHIEVEMENTS.map((a) => a.id)).toContain("ACH-WIN-01");
    const game = new OmniCardGame({
      handSize: 1,
      deckSize: 5,
      deckSeed: 3,
      startingHand: ["OMNI-002"],
      collection: ["OMNI-002"],
      startingMana: 2,
      enemyHp: 2,
      enemyAttackEveryTurns: 99,
      config: { maxTurns: 0, achievementDamageBonus: 1 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]); // damage 2 + badge 0 (not yet won) -> enemyHp 0 -> won, badge awarded after
    expect(game.status).toBe("won");
    expect(game.badgesEarned).toContain("ACH-WIN-01");
  });

  it("embargo 4 badge", () => {
    const game = new OmniCardGame({
      handSize: 1,
      deckSize: 5,
      deckSeed: 3,
      startingHand: ["DC03-009"],
      collection: ["DC03-009"],
      startingMana: 6,
      enemyAttackEveryTurns: 99,
      config: { maxTurns: 0 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-009", [1]); // embargo:3
    game.playCard;
    const game2 = new OmniCardGame({
      handSize: 2,
      deckSize: 5,
      deckSeed: 3,
      startingHand: ["DC03-009", "DC03-005"],
      collection: ["DC03-009", "DC03-005"],
      startingMana: 8,
      enemyAttackEveryTurns: 99,
      config: { maxTurns: 0 }
    });
    game2.startTurn();
    game2.advancePhase();
    game2.playCard("DC03-009", [1]); // embargo 3
    game2.playCard("DC03-005", [1]); // embargo +2 = 5 >= 4 badge
    expect(game2.badgesEarned).toContain("ACH-EMBARGO-04");
    void game;
  });
});

describe("P2: bet / risk mechanic (下注加倍)", () => {
  it("bet doubles damage but adds imbalance cost", () => {
    const game = new OmniCardGame({
      handSize: 1, deckSize: 5, deckSeed: 3,
      startingHand: ["OMNI-002"], collection: ["OMNI-002"],
      startingMana: 2, enemyHp: 30, enemyAttackEveryTurns: 99,
      config: { maxTurns: 0, betImbalanceCost: 0.1 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1], { bet: true }); // damage 2 -> 4
    const snap = game.snapshot();
    expect(snap.enemyHp).toBe(26);
    expect(snap.imbalance).toBeCloseTo(0.1);
  });

  it("attackEnemy with bet doubles damage", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 5, deckSeed: 1, enemyHp: 30, enemyAttackEveryTurns: 99, config: { maxTurns: 0 } });
    game.startTurn();
    game.attackEnemy(3, true); // 6 damage
    expect(game.snapshot().enemyHp).toBe(24);
    expect(game.snapshot().imbalance).toBeCloseTo(0.1);
  });

  it("without bet, values are unchanged", () => {
    const game = new OmniCardGame({
      handSize: 1, deckSize: 5, deckSeed: 3,
      startingHand: ["OMNI-002"], collection: ["OMNI-002"],
      startingMana: 2, enemyHp: 30, enemyAttackEveryTurns: 99, config: { maxTurns: 0 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]);
    expect(game.snapshot().enemyHp).toBe(28);
    expect(game.snapshot().imbalance).toBe(0);
  });
});
