import type { OmniCardDef } from "./types.js";

/**
 * 第十九卡池 DC19：《輝光聖所 · Hallowlight》（聖光·祝福·裁決主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - radiance:N 聖輝：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - blessing:N 祝福：累積 N 層，本回合結束回復 N 生命並清零
 * - judgment:N 神罰：消耗全部 radiance 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC19_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC19-001",
    name: "輝刃凝光",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "聖輝凝結：累積 2 層聖輝", effect: "radiance:2" },
      { sequence: 2, parentSequence: 1, label: "輝刃斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC19-002",
    name: "祝福聖泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "聖泉湧動：累積 3 層祝福", effect: "blessing:3" },
      { sequence: 2, parentSequence: 1, label: "祝福沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC19-003",
    name: "光幕彌天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "光幕灑落：累積 3 層聖輝", effect: "radiance:3" },
      { sequence: 2, parentSequence: 1, label: "光幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC19-004",
    name: "聖痕灼印",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "聖光烙印：累積 4 層聖輝", effect: "radiance:4" },
      { sequence: 2, parentSequence: 1, label: "灼印重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC19-005",
    name: "曙光禮贊",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨光禮贊：造成 2 傷害、累積 2 層祝福", effect: "damage:2,blessing:2" },
      { sequence: 2, parentSequence: 1, label: "禮贊禱詞：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC19-006",
    name: "穹頂神罰",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "聖光匯聚：累積 4 層聖輝", effect: "radiance:4" },
      { sequence: 2, parentSequence: 1, label: "神罰降臨：消耗全部聖輝，每層造成 2 傷害", effect: "judgment:1" }
    ]
  },
  {
    cardId: "DC19-007",
    name: "暮光禱言",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "暮光禱言：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC19-008",
    name: "寂靜光暈",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "光暈迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥光見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC19-009",
    name: "光誓之裁",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下光誓：累積 6 層聖輝", effect: "radiance:6" },
      { sequence: 2, parentSequence: 1, label: "光誓裁決：消耗全部聖輝每層 2 傷害，並造成 3 傷害", effect: "judgment:1,damage:3" }
    ]
  }
];

export function findDc19Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC19_CARDS.find((card) => card.cardId === normalized);
}
