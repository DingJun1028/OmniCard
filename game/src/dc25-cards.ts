import type { OmniCardDef } from "./types.js";

/**
 * 第二十五卡池 DC25：《棘冠荒林 · Thornweald》（荊棘·樹汁·蔓生主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - briar:N 荊棘：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - sap:N 樹汁：累積 N 層，本回合結束回復 N 生命並清零
 * - overgrow:N 蔓生：消耗全部 briar 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC25_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC25-001",
    name: "棘刃凝刺",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "荊棘凝結：累積 2 層荊棘", effect: "briar:2" },
      { sequence: 2, parentSequence: 1, label: "棘刃刺擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC25-002",
    name: "樹汁甘泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "甘泉湧動：累積 3 層樹汁", effect: "sap:3" },
      { sequence: 2, parentSequence: 1, label: "樹汁沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC25-003",
    name: "綠幕垂天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "綠幕垂落：累積 3 層荊棘", effect: "briar:3" },
      { sequence: 2, parentSequence: 1, label: "綠幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC25-004",
    name: "棘痕裂膚",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "荊棘烙印：累積 4 層荊棘", effect: "briar:4" },
      { sequence: 2, parentSequence: 1, label: "裂膚重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC25-005",
    name: "晨露潤林",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層樹汁", effect: "damage:2,sap:2" },
      { sequence: 2, parentSequence: 1, label: "潤林歸心：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC25-006",
    name: "冠頂蔓生",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "荊棘匯聚：累積 4 層荊棘", effect: "briar:4" },
      { sequence: 2, parentSequence: 1, label: "蔓生爆發：消耗全部荊棘，每層造成 2 傷害", effect: "overgrow:1" }
    ]
  },
  {
    cardId: "DC25-007",
    name: "荒林夜鳴",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜鳴低垂：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC25-008",
    name: "寂靜棘霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "棘霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥霧見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC25-009",
    name: "棘誓之纏",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下棘誓：累積 6 層荊棘", effect: "briar:6" },
      { sequence: 2, parentSequence: 1, label: "棘誓蔓爆：消耗全部荊棘每層 2 傷害，並造成 3 傷害", effect: "overgrow:1,damage:3" }
    ]
  }
];

export function findDc25Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC25_CARDS.find((card) => card.cardId === normalized);
}
