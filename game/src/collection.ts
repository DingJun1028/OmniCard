import { findCardDefAny, shuffle } from "./deck.js";
import type { CardRarity } from "./types.js";

/**
 * 集散式收集系統（v5）：卡牌的稀有度與元素色固定在卡牌定義上，
 * 玩家靠「購買」（萬能幣）或「合成」（萬能卡牌碎片，來自關卡獎勵）取得卡牌，
 * 不再從全卡池隨機抽牌。
 */

export const RARITY_PRICE: Record<CardRarity, number> = { 普通: 50, 稀有: 120, 貴重: 300, 聖骸: 800 };
export const RARITY_SHARD_COST: Record<CardRarity, number> = { 普通: 3, 稀有: 6, 貴重: 10, 聖骸: 16 };
export const SHOP_SIZE = 5;
export const LEVEL_REWARD = { currency: 100, shards: 2 } as const;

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