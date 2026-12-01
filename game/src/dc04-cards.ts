import type { OmniCardDef } from "./types.js";

/**
 * 第四波卡池 DC04：《潮汐回聲 · Tidal Echo》
 *
 * 新機制：resonate:N —— 本回合已出過同色卡時，額外對敵方造成 N 傷害。
 *備註：帶小數失衡的卡刻意不設 color，避免場域同色 +1 放大失衡。
 */
export const DC04_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC04-001",
    name: "潮汐魚群",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "魚群衝刺：造成 1 傷害", effect: "damage:1" },
      { sequence: 2, parentSequence: 1, label: "共鳴：本回合同色已出牌則再造成 3", effect: "resonate:3" }
    ]
  },
  {
    cardId: "DC04-002",
    name: "回聲螺號",
    cost: 2,
    color: "藍",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "吹響螺號：造成 2 傷害", effect: "damage:2" },
      { sequence: 2, parentSequence: 1, label: "共鳴音爆：同色共鳴 4 傷害", effect: "resonate:4" }
    ]
  },
  {
    cardId: "DC04-003",
    name: "浪牆",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "築起浪牆：獲得 4 護甲", effect: "armor:4" },
      { sequence: 2, parentSequence: 1, label: "浪牆崩塌：下次敵方攻擊反彈 2", effect: "thorns:2" }
    ]
  },
  {
    cardId: "DC04-004",
    name: "潮汐記憶",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "回憶潮汐：抽 1 張牌", effect: "draw:1" },
      { sequence: 2, parentSequence: 1, label: "共鳴回憶：同色共鳴 2 傷害並抽 1 張", effect: "resonate:2,draw:1" }
    ]
  },
  {
    cardId: "DC04-005",
    name: "深淵低語",
    cost: 3,
    rarity: "聖骸",
    category: "事件",
    choices: [
      { sequence: 1, label: "低語：敵方系統失衡 +0.2", effect: "imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "深淵平靜：熵 -3", effect: "entropy:-3" }
    ]
  },
  {
    cardId: "DC04-006",
    name: "潮汐浪潮",
    cost: 4,
    color: "黃",
    rarity: "貴重",
    category: "事件",
    choices: [
      { sequence: 1, label: "浪潮襲來：造成 5 傷害", effect: "damage:5" },
      { sequence: 2, parentSequence: 1, label: "共鳴浪潮：同色共鳴 5 傷害", effect: "resonate:5" }
    ]
  }
];

export function findDc04Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC04_CARDS.find((card) => card.cardId === normalized);
}
