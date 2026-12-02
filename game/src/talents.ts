import type { GameConfig } from "./config.js";

/**
 * RPG 養成：天賦（talent）樹。用遊戲幣購買，每級生效。
 */
export interface TalentDef {
  id: string;
  name: string;
  description: string;
  maxRank: number;
  costPerRank: number;
}

export const TALENTS: readonly TalentDef[] = [
  { id: "TALENT-VITA", name: "生命強化", description: "每級 +3 最大生命", maxRank: 5, costPerRank: 150 },
  { id: "TALENT-MANA", name: "法力深湣", description: "每級 +1 法力上限", maxRank: 5, costPerRank: 150 },
  { id: "TALENT-MERCHANT", name: "商人精明", description: "每級購買/抽卡價折 10%", maxRank: 3, costPerRank: 200 },
  { id: "TALENT-SCHOLAR", name: "學者素装", description: "每級 +20% 英雄經驗值", maxRank: 5, costPerRank: 120 }
];

export function findTalent(id: string): TalentDef | undefined {
  const n = id.trim().toUpperCase();
  return TALENTS.find((t) => t.id === n);
}

export function talentDiscount(talents: ReadonlyMap<string, number>): number {
  return Math.min((talents.get("TALENT-MERCHANT") ?? 0) * 0.1, 0.3);
}

export function heroExpMultiplier(talents: ReadonlyMap<string, number>): number {
  return 1 + (talents.get("TALENT-SCHOLAR") ?? 0) * 0.2;
}

export function heroMaxHpBonus(talents: ReadonlyMap<string, number>): number {
  return (talents.get("TALENT-VITA") ?? 0) * 3;
}

export function heroMaxManaBonus(talents: ReadonlyMap<string, number>): number {
  return talents.get("TALENT-MANA") ?? 0;
}
