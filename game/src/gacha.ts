import type { GameConfig } from "./config.js";
import { parseEffect } from "./effects.js";
import type { CardRarity, OmniCardDef } from "./types.js";

/**
 * 抽卡（gacha）：稀有度就是獲得卡片時的稀有度，抽卡機率與牌庫權重共用 config.rarityWeight（與其他卡片一致）。
 */

export const RARITY_ORDER: readonly CardRarity[] = [
  "普通",
  "稀有",
  "貴重",
  "聖骸",
  "聖典"
];

export function pullRarity(rng: () => number, config: GameConfig): CardRarity {
  const weights = RARITY_ORDER.map((r) => config.rarityWeight[r]);
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < RARITY_ORDER.length; i += 1) {
    x -= weights[i]!;
    if (x < 0) {
      return RARITY_ORDER[i]!;
    }
  }
  return RARITY_ORDER[RARITY_ORDER.length - 1]!;
}

export function pullCardId(
  rng: () => number,
  catalog: readonly OmniCardDef[],
  rarity: CardRarity,
  weightBonus?: (def: OmniCardDef) => number
): string {
  const pool = catalog.filter((c) => (c.rarity ?? "普通") === rarity);
  if (pool.length === 0) {
    return catalog[0]!.cardId;
  }
  if (weightBonus === undefined) {
    const pick = pool[Math.floor(rng() * pool.length)];
    return (pick ?? catalog[0]!).cardId;
  }
  const weights = pool.map((c) => 1 + Math.max(0, weightBonus(c)));
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < pool.length; i += 1) {
    x -= weights[i]!;
    if (x < 0) {
      return pool[i]!.cardId;
    }
  }
  return pool[pool.length - 1]!.cardId;
}

export function pullCardIdAtLeast(
  rng: () => number,
  catalog: readonly OmniCardDef[],
  config: GameConfig,
  minRarity: CardRarity,
  weightBonus?: (def: OmniCardDef) => number
): string {
  const minIndex = RARITY_ORDER.indexOf(minRarity);
  const tier = RARITY_ORDER.slice(Math.max(0, minIndex));
  const weights = tier.map((r) => config.rarityWeight[r]);
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  let rarity = tier[tier.length - 1]!;
  for (let i = 0; i < tier.length; i += 1) {
    x -= weights[i]!;
    if (x < 0) {
      rarity = tier[i]!;
      break;
    }
  }
  return pullCardId(rng, catalog, rarity, weightBonus);
}

const EFFECT_POWER: Record<string, number> = {
  damage: 1,
  piercing: 1,
  armor: 0.7,
  heal: 0.8,
  draw: 0.6,
  mana: 0.5,
  embargo: 0.8,
  damage_reduce: 0.7,
  mana_drain: 0.6,
  lockout_win: 2,
  remedy: 1,
  event_trigger: 0.5,
  recycle: 0.5,
  entropy: 0.5,
  lifesteal: 0.8,
  thorns: 0.7,
  combo: 0.8,
  overload: 1,
  shatter: 0.9,
  execute: 1.5,
  burn: 0.6,
  freeze: 0.8,
  ward: 0.7,
  chill: 0.6,
  volt: 0.7,
  surge: 0.8,
  chain: 0.7,
  bloom: 0.8,
  spore: 0.7,
  root: 0.6,
  tide: 0.6,
  mirror: 0.8,
  veil: 0.7
};

/** 卡片強度度量（與稀有度成正比）：成本 + 效果權重加總。 */
export function cardPower(def: OmniCardDef): number {
  const best = Math.max(...def.choices.map((choice) =>
    parseEffect(choice.effect).reduce((sum, token) => sum + token.value * (EFFECT_POWER[token.key] ?? 0.5), 0)
  ));
  return def.cost + best;
}
