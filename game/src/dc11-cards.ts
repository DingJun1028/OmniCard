import type { OmniCardDef } from "./types.js";

/**
 * 第十一卡池 DC11：《雷鳴澤 · Thunderfen Marsh》（雷電與爆發主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - surge:N 雷湧：本回合內每打出 1 張卡額外造成 N 傷害（即時結算）
 * - chain:N 連鎖：抽到的下 N 張牌費用 -1（本回合）
 * - volt:N 電壓：累積 N 層；敵方每次攻擊時受到 1 層電壓反傷，並消耗 1 層
 *
 * 備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成滿值直接敗北。
 */

export const DC11_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC11-001",
    name: "沼澤斥候",
    cost: 1,
    color: "橙",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "投槍：造成 3 傷害", effect: "damage:3" },
      { sequence: 2, parentSequence: 1, label: "雷湧追擊：額外造成 2 傷害", effect: "surge:2" }
    ]
  },
  {
    cardId: "DC11-002",
    name: "引雷木樁",
    cost: 2,
    color: "黃",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "佈設電網：累積 3 層電壓", effect: "volt:3" },
      { sequence: 2, parentSequence: 1, label: "導雷一擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC11-003",
    name: "急雨連發",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "連鎖充能：下 3 張牌費用 -1", effect: "chain:3" },
      { sequence: 2, parentSequence: 1, label: "驟雨打擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC11-004",
    name: "雷鳴蟾蜍",
    cost: 3,
    color: "靛",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "雷鳴咆哮：每打出 1 張卡額外造成 2 傷害", effect: "surge:2" },
      { sequence: 2, parentSequence: 1, label: "電流吐息：造成 3 傷害", effect: "damage:3" }
    ]
  },
  {
    cardId: "DC11-005",
    name: "雷雲壓頂",
    cost: 3,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "召喚雷雲：造成 3 傷害並累積 3 層電壓", effect: "damage:3,volt:3" },
      { sequence: 2, parentSequence: 1, label: "連鎖釋放：下 2 張牌費用 -1", effect: "chain:2" }
    ]
  },
  {
    cardId: "DC11-006",
    name: "千伏之怒",
    cost: 4,
    color: "黃",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "雷霆萬鈞：累積 3 層電壓", effect: "volt:3" },
      { sequence: 2, parentSequence: 1, label: "雷湧爆發：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC11-007",
    name: "雷雨交加",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "暴雨突襲：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "搶修電線：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC11-008",
    name: "沼澤陷落",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "地面塌陷：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "鋪設木板：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC11-009",
    name: "雷鳴之誓",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下雷誓：累積 4 封鎖", effect: "embargo:4" },
      { sequence: 2, parentSequence: 1, label: "雷霆平災：失衡 -0.4、熵 -3、造成 2 傷害", effect: "remedy:0.4,entropy:-3,damage:2" }
    ]
  }
];

export function findDc11Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC11_CARDS.find((card) => card.cardId === normalized);
}