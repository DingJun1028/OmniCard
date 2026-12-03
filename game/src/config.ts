import type { CardRarity } from "./types.js";

/**
 * 遊戲數值引數集中於此（唯一來源）。引擎、牌庫、商店、經濟系統全部從這裡取值，
 * 可透過 OmniCardGameOptions.config 區域性覆寫。
 */
export interface GameConfig {
  startingHp: number;
  enemyHp: number;
  handSize: number;
  handLimit: number;
  maxManaCap: number;
  deckSize: number;
  enemyAttackPower: number;
  enemyAttackEveryTurns: number;
  embargoWinThreshold: number;
  imbalanceLose: number;
  entropyWin: number;
  aetherRainEveryTurns: number;
  levelReward: { currency: number; shards: number };
  shopSize: number;
  shopMemoryFactionDiscount: number;
  proficiencyRankThresholds: readonly number[];
  proficiencyMaxLevel: number;
  proficiencyBonusPerLevel: number;
  proficiencyMemoryColorMultiplier: number;
  maxTurns: number;
  bankedManaRatio: number;
  bankedManaCap: number;
  achievementDamageBonus: number;
  resonanceMaxChain: number;
  fieldPulseEvery: number;
  bondPairs: readonly (readonly [string, string])[];
  mirrorIntentThreshold: number;
  rewindUsesPerGame: number;
  sanctumHpThreshold: number;
  sanctumManaBonus: number;
  cursePerEmbargo: number;
  foresightEnabled: boolean;
  whisperEnabled: boolean;
  levelHpPerLevel: number;
  levelAttackPerLevel: number;
  enemyTurnEnabled: boolean;
  enemyActions: readonly string[];
  rarityPrice: Record<CardRarity, number>;
  rarityShardCost: Record<CardRarity, number>;
  rarityWeight: Record<CardRarity, number>;
  gachaCostPerPull: number;
  gachaCardsPerPull: number;
  gachaPityRarity: CardRarity;
  gachaMemoryFactionBonus: number;
  heroExpPerWin: number;
  heroExpPerQuest: number;
  questMemoryBonusMultiplier: number;
  heroExpPerExpedition: number;
  expeditionMemoryBonusMultiplier: number;
  heroLevelThresholds: readonly number[];
  heroLevelHpBonus: number;
  heroLevelCurrencyBonus: number;
}

export type GameConfigOverride = {
  [K in keyof GameConfig]?: GameConfig[K] extends { currency: number; shards: number }
    ? Partial<GameConfig[K]>
    : GameConfig[K];
};

export const DEFAULT_GAME_CONFIG: GameConfig = {
  startingHp: 30,
  enemyHp: 42,
  handSize: 4,
  handLimit: 10,
  maxManaCap: 10,
  deckSize: 12,
  enemyAttackPower: 5,
  enemyAttackEveryTurns: 2,
  embargoWinThreshold: 4,
  imbalanceLose: 1.0,
  entropyWin: -10,
  aetherRainEveryTurns: 3,
  levelReward: { currency: 100, shards: 2 },
  shopSize: 5,
  shopMemoryFactionDiscount: 0.2,
  proficiencyRankThresholds: [10, 100, 1000, 10000, 100000],
  proficiencyMaxLevel: 4,
  proficiencyBonusPerLevel: 1,
  proficiencyMemoryColorMultiplier: 2,
  maxTurns: 12,
  bankedManaRatio: 0,
  bankedManaCap: 3,
  achievementDamageBonus: 1,
  resonanceMaxChain: 3,
  fieldPulseEvery: 999,
  bondPairs: [],
  mirrorIntentThreshold: 999,
  rewindUsesPerGame: 1,
  sanctumHpThreshold: 999,
  sanctumManaBonus: 1,
  cursePerEmbargo: 0,
  foresightEnabled: false,
  whisperEnabled: true,
  levelHpPerLevel: 10,
  levelAttackPerLevel: 1,
  enemyTurnEnabled: false,
  enemyActions: ["attack"],
  rarityPrice: { "普通": 50, "稀有": 120, "貴重": 300, "聖骸": 800, "聖典": 2000 },
  rarityShardCost: { "普通": 3, "稀有": 6, "貴重": 10, "聖骸": 16, "聖典": 30 },
  rarityWeight: { "普通": 8, "稀有": 6, "貴重": 4, "聖骸": 2, "聖典": 1 },
  gachaCostPerPull: 100,
  gachaCardsPerPull: 10,
  gachaPityRarity: "稀有",
  gachaMemoryFactionBonus: 0.5,
  heroExpPerWin: 50,
  heroExpPerQuest: 20,
  questMemoryBonusMultiplier: 2,
  heroExpPerExpedition: 40,
  expeditionMemoryBonusMultiplier: 2,
  heroLevelThresholds: [100, 300, 600, 1000, 2000],
  heroLevelHpBonus: 3,
  heroLevelCurrencyBonus: 50
};

export function mergeGameConfig(base: GameConfig, override?: GameConfigOverride): GameConfig {
  if (override === undefined) {
    return base;
  }
  const merged: GameConfig = { ...base, ...override, levelReward: { ...base.levelReward, ...override.levelReward } };
  return merged;
}

export type Difficulty = "easy" | "normal" | "hard" | "nightmare";
export const DIFFICULTY_PRESETS: Record<Difficulty, GameConfigOverride> = {
  easy: { enemyHp: 30, enemyAttackPower: 3, enemyAttackEveryTurns: 3, maxTurns: 15 },
  normal: {},
  hard: { enemyHp: 55, enemyAttackPower: 6, enemyAttackEveryTurns: 1, maxTurns: 10, startingHp: 25 },
  nightmare: { enemyHp: 70, enemyAttackPower: 8, enemyAttackEveryTurns: 1, maxTurns: 8, startingHp: 25 }
};
