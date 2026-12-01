import { LEVEL_REWARD } from "./collection.js";
import { autoPlay } from "./demo.js";
import { OmniCardGame, type OmniCardGameOptions } from "./engine.js";
import type { EnemyBehavior } from "./combat.js";
import type { GameStatus, OmniCardSnapshot } from "./types.js";

export interface LevelDef {
  levelId: string;
  name: string;
  enemyHp: number;
  enemyBehavior: EnemyBehavior;
  enemyAttackPower: number;
  enemyAttackEveryTurns: number;
  deckSize: number;
  deckSeed: number;
  rewardMultiplier: number;
  maxTurns: number;
}

export const LEVELS: readonly LevelDef[] = [
  {
    levelId: "LV-01",
    name: "初識星環",
    enemyHp: 20,
    enemyBehavior: "steady",
    enemyAttackPower: 2,
    enemyAttackEveryTurns: 2,
    deckSize: 10,
    deckSeed: 3,
    rewardMultiplier: 1,
    maxTurns: 20
  },
  {
    levelId: "LV-02",
    name: "迷霧前哨",
    enemyHp: 26,
    enemyBehavior: "steady",
    enemyAttackPower: 3,
    enemyAttackEveryTurns: 2,
    deckSize: 12,
    deckSeed: 5,
    rewardMultiplier: 1,
    maxTurns: 20
  },
  {
    levelId: "LV-03",
    name: "墜星之夜",
    enemyHp: 32,
    enemyBehavior: "aggressive",
    enemyAttackPower: 3,
    enemyAttackEveryTurns: 2,
    deckSize: 12,
    deckSeed: 7,
    rewardMultiplier: 2,
    maxTurns: 24
  },
  {
    levelId: "LV-04",
    name: "星環核心",
    enemyHp: 40,
    enemyBehavior: "boss",
    enemyAttackPower: 3,
    enemyAttackEveryTurns: 2,
    deckSize: 14,
    deckSeed: 11,
    rewardMultiplier: 3,
    maxTurns: 24
  }
];

export interface LevelReward {
  currency: number;
  shards: number;
}

export interface LevelResult {
  level: LevelDef;
  status: GameStatus;
  turns: number;
  reward: LevelReward;
  log: string[];
  snapshot: OmniCardSnapshot;
}

export interface PlayLevelOptions {
  startingHand?: string[];
  currency?: number;
  shards?: number;
  collection?: string[];
  startingMana?: number;
  maxMana?: number;
}

export function levelReward(level: LevelDef, won: boolean): LevelReward {
  if (!won) {
    return { currency: 0, shards: 0 };
  }
  return {
    currency: LEVEL_REWARD.currency * level.rewardMultiplier,
    shards: LEVEL_REWARD.shards * level.rewardMultiplier
  };
}

export function playLevel(level: LevelDef, options?: PlayLevelOptions): LevelResult {
  const gameOptions: OmniCardGameOptions = {
    startingMana: options?.startingMana ?? 3,
    maxMana: options?.maxMana ?? 8,
    enemyHp: level.enemyHp,
    enemyBehavior: level.enemyBehavior,
    enemyAttackPower: level.enemyAttackPower,
    enemyAttackEveryTurns: level.enemyAttackEveryTurns,
    deckSize: level.deckSize,
    deckSeed: level.deckSeed,
    ...(options?.startingHand !== undefined ? { startingHand: options.startingHand } : {}),
    ...(options?.currency !== undefined ? { currency: options.currency } : {}),
    ...(options?.shards !== undefined ? { shards: options.shards } : {}),
    ...(options?.collection !== undefined ? { collection: options.collection } : {})
  };
  const game = new OmniCardGame(gameOptions);
  autoPlay(game, level.maxTurns, 2);
  const snapshot = game.snapshot();
  const won = snapshot.status === "won";
  if (won) {
    game.completeLevel();
  }
  return {
    level,
    status: snapshot.status,
    turns: game.currentTurn,
    reward: levelReward(level, won),
    log: [...game.eventLog],
    snapshot
  };
}

export interface CampaignResult {
  status: "completed" | "failed";
  failedLevelId?: string;
  levels: LevelResult[];
  totalReward: LevelReward;
}

export function runCampaign(options?: {
  levels?: readonly LevelDef[];
  playOptions?: PlayLevelOptions;
}): CampaignResult {
  const levels = options?.levels ?? LEVELS;
  const results: LevelResult[] = [];
  const total: LevelReward = { currency: 0, shards: 0 };
  for (const level of levels) {
    const result = playLevel(level, options?.playOptions);
    results.push(result);
    total.currency += result.reward.currency;
    total.shards += result.reward.shards;
    if (result.status !== "won") {
      return {
        status: "failed",
        failedLevelId: level.levelId,
        levels: results,
        totalReward: total
      };
    }
  }
  return { status: "completed", levels: results, totalReward: total };
}
