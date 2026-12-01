import { describe, expect, it } from "vitest";
import { LEVELS, levelReward, playLevel, runCampaign, type LevelDef } from "../src/levels.js";
import { LEVEL_REWARD } from "../src/collection.js";
import { OmniCardGame } from "../src/engine.js";

describe("level definitions", () => {
  it("has unique level ids and escalating difficulty", () => {
    const ids = LEVELS.map((level) => level.levelId);
    expect(new Set(ids).size).toBe(ids.length);
    for (let i = 1; i < LEVELS.length; i++) {
      const prev = LEVELS[i - 1];
      const curr = LEVELS[i];
      if (prev === undefined || curr === undefined) continue;
      expect(curr.enemyHp).toBeGreaterThanOrEqual(prev.enemyHp);
      expect(curr.rewardMultiplier).toBeGreaterThanOrEqual(prev.rewardMultiplier);
    }
  });
});

describe("levelReward", () => {
  it("grants multiplied rewards only on win", () => {
    const level = LEVELS[2];
    if (level === undefined) throw new Error("missing level");
    expect(levelReward(level, true)).toEqual({
      currency: LEVEL_REWARD.currency * level.rewardMultiplier,
      shards: LEVEL_REWARD.shards * level.rewardMultiplier
    });
    expect(levelReward(level, false)).toEqual({ currency: 0, shards: 0 });
  });
});

describe("playLevel", () => {
  const easyWin: LevelDef = {
    levelId: "LV-TEST",
    name: "測試關卡",
    enemyHp: 2,
    enemyBehavior: "steady",
    enemyAttackPower: 0,
    enemyAttackEveryTurns: 99,
    deckSize: 4,
    deckSeed: 1,
    rewardMultiplier: 2,
    maxTurns: 5
  };

  it("wins a trivial level and grants the multiplied reward", () => {
    const result = playLevel(easyWin, { startingHand: ["DC03-001", "DC03-005"] });
    expect(result.status).toBe("won");
    expect(result.reward).toEqual({
      currency: LEVEL_REWARD.currency * 2,
      shards: LEVEL_REWARD.shards * 2
    });
    expect(result.log.some((line) => line.includes("關卡完成"))).toBe(true);
  });

  it("grants no reward on a loss", () => {
    const impossible: LevelDef = { ...easyWin, levelId: "LV-HARD", enemyHp: 999, enemyAttackPower: 50, enemyAttackEveryTurns: 1 };
    const result = playLevel(impossible, { startingHand: ["DC03-009"] });
    expect(result.status).toBe("lost");
    expect(result.reward).toEqual({ currency: 0, shards: 0 });
  });
});

describe("runCampaign", () => {
  it("stops at the first failed level and sums rewards of won levels", () => {
    const winLevel: LevelDef = {
      levelId: "LV-C1",
      name: "贏",
      enemyHp: 2,
      enemyBehavior: "steady",
      enemyAttackPower: 0,
      enemyAttackEveryTurns: 99,
      deckSize: 4,
      deckSeed: 1,
      rewardMultiplier: 1,
      maxTurns: 5
    };
    const loseLevel: LevelDef = {
      levelId: "LV-C2",
      name: "輸",
      enemyHp: 999,
      enemyBehavior: "steady",
      enemyAttackPower: 50,
      enemyAttackEveryTurns: 1,
      deckSize: 4,
      deckSeed: 1,
      rewardMultiplier: 5,
      maxTurns: 5
    };
    const result = runCampaign({
      levels: [winLevel, loseLevel],
      playOptions: { startingHand: ["DC03-001"] }
    });
    expect(result.status).toBe("failed");
    expect(result.failedLevelId).toBe("LV-C2");
    expect(result.levels).toHaveLength(2);
    expect(result.totalReward).toEqual({
      currency: LEVEL_REWARD.currency,
      shards: LEVEL_REWARD.shards
    });
  });

  it("completes when every level is won", () => {
    const winLevel: LevelDef = {
      levelId: "LV-OK",
      name: "贏",
      enemyHp: 2,
      enemyBehavior: "steady",
      enemyAttackPower: 0,
      enemyAttackEveryTurns: 99,
      deckSize: 4,
      deckSeed: 1,
      rewardMultiplier: 1,
      maxTurns: 5
    };
    const result = runCampaign({
      levels: [winLevel, { ...winLevel, levelId: "LV-OK-2" }],
      playOptions: { startingHand: ["DC03-001"] }
    });
    expect(result.status).toBe("completed");
    expect(result.levels).toHaveLength(2);
  });
});

describe("completeLevel engine hook", () => {
  it("adds currency and shards exactly once per call", () => {
    const game = new OmniCardGame({ startingMana: 3, currency: 10, shards: 1 });
    game.completeLevel();
    expect(game.currencyAmount).toBe(10 + LEVEL_REWARD.currency);
    expect(game.shardCount).toBe(1 + LEVEL_REWARD.shards);
  });
});
