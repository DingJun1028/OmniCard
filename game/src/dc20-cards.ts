import type { OmniCardDef } from "./types.js";

/**
 * 第二十卡池 DC20：《影蝕深淵 · Umbral Deep》（暗影·暮色·深淵主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - shade:N 暗影：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - dusk:N 暮色：累積 N 層，本回合結束回復 N 生命並清零
 * - abyss:N 深淵：消耗全部 shade 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC20_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC20-001",
    name: "影牙凝息",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "暗影凝結：累積 2 層暗影", effect: "shade:2" },
      { sequence: 2, parentSequence: 1, label: "影牙撕咬：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC20-002",
    name: "暮色歸泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "暮色湧動：累積 3 層暮色", effect: "dusk:3" },
      { sequence: 2, parentSequence: 1, label: "暮色沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC20-003",
    name: "夜幕侵天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "夜幕侵襲：累積 3 層暗影", effect: "shade:3" },
      { sequence: 2, parentSequence: 1, label: "夜幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC20-004",
    name: "影痕噬魂",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "暗影侵蝕：累積 4 層暗影", effect: "shade:4" },
      { sequence: 2, parentSequence: 1, label: "噬魂重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC20-005",
    name: "晨露斂息",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層暮色", effect: "damage:2,dusk:2" },
      { sequence: 2, parentSequence: 1, label: "夜幕散去：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC20-006",
    name: "淵底深墜",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "暗影匯聚：累積 4 層暗影", effect: "shade:4" },
      { sequence: 2, parentSequence: 1, label: "深淵墜落：消耗全部暗影，每層造成 2 傷害", effect: "abyss:1" }
    ]
  },
  {
    cardId: "DC20-007",
    name: "黑淵夜幕",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜幕低垂：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC20-008",
    name: "寂靜影霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "影霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥影見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC20-009",
    name: "淵誓之蝕",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下淵誓：累積 6 層暗影", effect: "shade:6" },
      { sequence: 2, parentSequence: 1, label: "深淵怒蝕：消耗全部暗影每層 2 傷害，並造成 3 傷害", effect: "abyss:1,damage:3" }
    ]
  }
];

export function findDc20Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC20_CARDS.find((card) => card.cardId === normalized);
}
