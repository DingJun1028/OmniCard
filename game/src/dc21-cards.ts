import type { OmniCardDef } from "./types.js";

/**
 * 第二十一卡池 DC21：《晶脈秘廷 · Runecourt》（秘法·符文·催化主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - rune:N 符文：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - channel:N 引導：累積 N 層，本回合結束回復 N 生命並清零
 * - catalyst:N 催化：消耗全部 rune 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC21_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC21-001",
    name: "符刃刻光",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "符文刻印：累積 2 層符文", effect: "rune:2" },
      { sequence: 2, parentSequence: 1, label: "符刃斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC21-002",
    name: "引導靈泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "靈泉引導：累積 3 層引導", effect: "channel:3" },
      { sequence: 2, parentSequence: 1, label: "靈泉沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC21-003",
    name: "秘幕垂天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "秘幕垂落：累積 3 層符文", effect: "rune:3" },
      { sequence: 2, parentSequence: 1, label: "秘幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC21-004",
    name: "符痕灼脈",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "秘法烙印：累積 4 層符文", effect: "rune:4" },
      { sequence: 2, parentSequence: 1, label: "灼脈重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC21-005",
    name: "晨露導流",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層引導", effect: "damage:2,channel:2" },
      { sequence: 2, parentSequence: 1, label: "導流歸脈：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC21-006",
    name: "廷頂催化",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "秘力匯聚：累積 4 層符文", effect: "rune:4" },
      { sequence: 2, parentSequence: 1, label: "催化爆發：消耗全部符文，每層造成 2 傷害", effect: "catalyst:1" }
    ]
  },
  {
    cardId: "DC21-007",
    name: "靜廷夜鈴",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜鈴低鳴：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC21-008",
    name: "寂靜秘霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "秘霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥霧見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC21-009",
    name: "符誓之爆",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下符誓：累積 6 層符文", effect: "rune:6" },
      { sequence: 2, parentSequence: 1, label: "符誓催爆：消耗全部符文每層 2 傷害，並造成 3 傷害", effect: "catalyst:1,damage:3" }
    ]
  }
];

export function findDc21Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC21_CARDS.find((card) => card.cardId === normalized);
}
