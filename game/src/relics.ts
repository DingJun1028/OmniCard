import type { GameConfig } from "./config.js";

/**
 * 裝備（聖物）：武器 / 護甲 / 護符 三槽位，購買裝備後永久生效。
 */
export type RelicSlot = "weapon" | "armor" | "charm";

export const RELIC_MAX_LEVEL = 5;

export interface RelicDef {
  id: string;
  name: string;
  slot: RelicSlot;
  cost: number;
  bonusDamage: number;
  bonusArmor: number;
  bonusMaxMana: number;
  healOnWin: number;
}

export const RELICS: readonly RelicDef[] = [
  { id: "RELIC-W1", name: "錘劍・RustyBlade", slot: "weapon", cost: 200, bonusDamage: 1, bonusArmor: 0, bonusMaxMana: 0, healOnWin: 0 },
  { id: "RELIC-W2", name: "聖劍・HolyBlade", slot: "weapon", cost: 600, bonusDamage: 3, bonusArmor: 0, bonusMaxMana: 0, healOnWin: 0 },
  { id: "RELIC-A1", name: "皮甲・Leather", slot: "armor", cost: 200, bonusDamage: 0, bonusArmor: 2, bonusMaxMana: 0, healOnWin: 0 },
  { id: "RELIC-A2", name: "鐵甲・IronPlate", slot: "armor", cost: 600, bonusDamage: 0, bonusArmor: 5, bonusMaxMana: 0, healOnWin: 0 },
  { id: "RELIC-C1", name: "護符・ManaCharm", slot: "charm", cost: 250, bonusDamage: 0, bonusArmor: 0, bonusMaxMana: 1, healOnWin: 0 },
  { id: "RELIC-C2", name: "聖護・VitalCharm", slot: "charm", cost: 700, bonusDamage: 0, bonusArmor: 0, bonusMaxMana: 0, healOnWin: 3 }
];

export function findRelic(id: string): RelicDef | undefined {
  const n = id.trim().toUpperCase();
  return RELICS.find((r) => r.id === n);
}

export function relicTotals(relics: ReadonlyMap<RelicSlot, string>, levels?: ReadonlyMap<RelicSlot, number>): {
  bonusDamage: number;
  bonusArmor: number;
  bonusMaxMana: number;
  healOnWin: number;
} {
  let bonusDamage = 0;
  let bonusArmor = 0;
  let bonusMaxMana = 0;
  let healOnWin = 0;
  for (const id of relics.values()) {
    const r = findRelic(id);
    if (r !== undefined) {
      const lv = levels?.get(r.slot) ?? 1;
      bonusDamage += r.bonusDamage * lv;
      bonusArmor += r.bonusArmor * lv;
      bonusMaxMana += r.bonusMaxMana * lv;
      healOnWin += r.healOnWin * lv;
    }
  }
  return { bonusDamage, bonusArmor, bonusMaxMana, healOnWin };
}
