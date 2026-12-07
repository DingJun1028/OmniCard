import type { OmniCardDef } from "./types.js";

/**
 * 第二十四卡池 DC24：《晶冠穹殿 · Crystal Spire》（晶體·稜鏡·折射主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - crystal:N 晶體：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - prism:N 稜鏡：累積 N 層，本回合結束回復 N 生命並清零
 * - refract:N 折射：消耗全部 crystal 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC24_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC24-001",
    name: "晶刃凝華",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "晶體凝結：累積 2 層晶體", effect: "crystal:2" },
      { sequence: 2, parentSequence: 1, label: "晶刃斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC24-002",
    name: "稜光聖泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "稜光湧動：累積 3 層稜鏡", effect: "prism:3" },
      { sequence: 2, parentSequence: 1, label: "稜光沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC24-003",
    name: "晶幕垂天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "晶幕垂落：累積 3 層晶體", effect: "crystal:3" },
      { sequence: 2, parentSequence: 1, label: "晶幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC24-004",
    name: "晶痕裂膚",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "晶體烙印：累積 4 層晶體", effect: "crystal:4" },
      { sequence: 2, parentSequence: 1, label: "裂膚重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC24-005",
    name: "晨露折光",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層稜鏡", effect: "damage:2,prism:2" },
      { sequence: 2, parentSequence: 1, label: "折光歸心：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC24-006",
    name: "冠頂折射",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "晶體匯聚：累積 4 層晶體", effect: "crystal:4" },
      { sequence: 2, parentSequence: 1, label: "折射爆發：消耗全部晶體，每層造成 2 傷害", effect: "refract:1" }
    ]
  },
  {
    cardId: "DC24-007",
    name: "晶殿夜鈴",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜鈴低鳴：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC24-008",
    name: "寂靜晶霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "晶霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥霧見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC24-009",
    name: "晶誓之裂",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下晶誓：累積 6 層晶體", effect: "crystal:6" },
      { sequence: 2, parentSequence: 1, label: "晶誓折爆：消耗全部晶體每層 2 傷害，並造成 3 傷害", effect: "refract:1,damage:3" }
    ]
  }
];

export function findDc24Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC24_CARDS.find((card) => card.cardId === normalized);
}
