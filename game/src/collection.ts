import { findCardDefAny, shuffle } from "./deck.js";
import { DEFAULT_GAME_CONFIG } from "./config.js";
import type { CardRarity } from "./types.js";

/**
 * 集散式收集系統（v5）：卡牌的稀有度與元素色固定在卡牌定義上，
 * 玩家靠「購買」（萬能幣）或「合成」（萬能卡牌碎片，來自關卡獎勵）取得卡牌，
 * 不再從全卡池隨機抽牌。
 */

export const RARITY_PRICE: Record<CardRarity, number> = DEFAULT_GAME_CONFIG.rarityPrice;
export const RARITY_SHARD_COST: Record<CardRarity, number> = DEFAULT_GAME_CONFIG.rarityShardCost;
export const SHOP_SIZE = DEFAULT_GAME_CONFIG.shopSize;
export const LEVEL_REWARD = DEFAULT_GAME_CONFIG.levelReward;

export function rarityOfCard(cardId: string): CardRarity {
  return findCardDefAny(cardId)?.rarity ?? "普通";
}

export function priceOfCard(cardId: string): number {
  return RARITY_PRICE[rarityOfCard(cardId)];
}

export function shardCostOfCard(cardId: string): number {
  return RARITY_SHARD_COST[rarityOfCard(cardId)];
}

export function buildShop(catalog: readonly string[], owned: readonly string[], seed: number): string[] {
  const unowned = catalog.filter((id) => !owned.includes(id));
  return shuffle(unowned, seed).slice(0, SHOP_SIZE);
}