import type { GameConfig } from "./config.js";

/**
 * 出征（expedition）：派卡牌出征換取獎勵，可重複挑戰以增加耐玩度。
 * 所有出征門檻為場次熟練度最高級（預設 典範 = config.proficiencyMaxLevel）。
 */
export interface ExpeditionDef {
  id: string;
  name: string;
  description: string;
  turns: number;
  requiredRank: number;
  reward: { currency: number; shards: number; card?: string };
}

export function expeditionRequiredRank(config: GameConfig): number {
  return config.proficiencyMaxLevel;
}

export function buildExpeditions(config: GameConfig): readonly ExpeditionDef[] {
  const rank = expeditionRequiredRank(config);
  return [
    { id: "EXP-01", name: "\u521d\u968e\u79d8\u5883", description: "\u57fa\u790e\u51fa\u5f81\uff0c\u734e150\u842c\u80fd\u5e63", turns: 1, requiredRank: rank, reward: { currency: 150, shards: 0 } },
    { id: "EXP-02", name: "\u6df1\u6df8\u56de\u5eca", description: "\u6df1\u5165\u63a2\u96aa\uff0c\u734e300\u842c\u80fd\u5e63+4\u788e\u7247", turns: 2, requiredRank: rank, reward: { currency: 300, shards: 4 } },
    { id: "EXP-03", name: "\u8056\u5178\u9060\u5f81", description: "\u6700\u9ad8\u6bbf\u5b9a\u9060\u5f81\uff0c\u734e500\u842c\u80fd\u5e63+8\u788e\u7247\u5361", turns: 3, requiredRank: rank, reward: { currency: 500, shards: 8, card: "DC03-009" } }
  ];
}
