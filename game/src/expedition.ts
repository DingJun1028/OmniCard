import type { GameConfig } from "./config.js";

/**
 * 出征（expedition）：派卡牌出征換取獎勵，可重複挑戰以增加耐玩度。
 * 所有出征門檻為場次熟練度最高階（預設 典範 = config.proficiencyMaxLevel）。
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
    { id: "EXP-01", name: "\u521d\u968e\u79d8\u5883", description: "\u57fa\u790e\u51fa\u5f81\uff0c\u734e150\u842c\u80fd\u5e63", turns: 1, requiredRank: 1, reward: { currency: 150, shards: 0 } },
    { id: "EXP-02", name: "\u6df1\u6df8\u56de\u5eca", description: "\u6df1\u5165\u63a2\u96aa\uff0c\u734e300\u842c\u80fd\u5e63+4\u788e\u7247", turns: 2, requiredRank: 3, reward: { currency: 300, shards: 4 } },
    { id: "EXP-03", name: "\u8056\u5178\u9060\u5f81", description: "\u6700\u9ad8\u6bbf\u5b9a\u9060\u5f81\uff0c\u734e500\u842c\u80fd\u5e63+8\u788e\u7247\u5361", turns: 3, requiredRank: rank, reward: { currency: 500, shards: 8, card: "DC03-009" } },
        { id: "EXP-04", name: "終烉深境", description: "超越聖典的終極挑戰，獎800萬能幣+12碎片+DC03-010", turns: 5, requiredRank: rank, reward: { currency: 800, shards: 12, card: "DC03-010" } },
    { id: "EXP-05", name: "主神試煉", description: "十大陣營的終極試煉，獎所選陣營主神卡（DC05）", turns: 7, requiredRank: rank, reward: { currency: 1200, shards: 20, card: "FACTION_GOD" } },
    { id: "EXP-06", name: "覺醒審判", description: "永恆覺醒的終極審判，獎1500萬能幣+24碎片+DC06-004", turns: 8, requiredRank: rank, reward: { currency: 1500, shards: 24, card: "DC06-004" } },
    { id: "EXP-07", name: "星環遠征", description: "穿越星環回廊的終極遠征，獎2000萬能幣+32碎片+DC08-008", turns: 10, requiredRank: rank, reward: { currency: 2000, shards: 32, card: "DC08-008" } }
  ,
    { id: "EXP-08", name: "燼痕港遠征", description: "穿越燼痕港的終極遠征，獎2500萬能幣+40碎片+DC09-009", turns: 12, requiredRank: rank, reward: { currency: 2500, shards: 40, card: "DC09-009" } },
    { id: "EXP-09", name: "霜息谷遠征", description: "穿越霜息谷的終極遠征，獎3000萬能幣+48碎片+DC10-009", turns: 14, requiredRank: rank, reward: { currency: 3000, shards: 48, card: "DC10-009" } },
    { id: "EXP-10", name: "雷鳴澤遠征", description: "穿越雷鳴澤的終極遠征，獎3500萬能幣+56碎片+DC11-009", turns: 16, requiredRank: rank, reward: { currency: 3500, shards: 56, card: "DC11-009" } },
    { id: "EXP-11", name: "幽林深淵遠征", description: "穿越幽林深淵的終極遠征，獎4000萬能幣+64碎片+DC12-009", turns: 18, requiredRank: rank, reward: { currency: 4000, shards: 64, card: "DC12-009" } },
    { id: "EXP-12", name: "琉璃海灣遠征", description: "穿越琉璃海灣的終極遠征，獎4500萬能幣+72碎片+DC13-009", turns: 20, requiredRank: rank, reward: { currency: 4500, shards: 72, card: "DC13-009" } }
  ];
}
