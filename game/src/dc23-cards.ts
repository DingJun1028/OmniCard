import type { OmniCardDef } from "./types.js";

/**
 * 第二十三卡池 DC23：《鋼心鍛廳 · Forgeheart》（鋼鐵·回火·鍛打主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - ingot:N 鋼錠：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - temper:N 回火：累積 N 層，本回合結束回復 N 生命並清零
 * - forge:N 鍛打：消耗全部 ingot 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC23_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC23-001",
    name: "鋼刃凝錠",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "鋼錠凝結：累積 2 層鋼錠", effect: "ingot:2" },
      { sequence: 2, parentSequence: 1, label: "鋼刃斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC23-002",
    name: "回火暖泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "回火湧動：累積 3 層回火", effect: "temper:3" },
      { sequence: 2, parentSequence: 1, label: "回火沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC23-003",
    name: "爐幕垂天",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "爐幕垂落：累積 3 層鋼錠", effect: "ingot:3" },
      { sequence: 2, parentSequence: 1, label: "爐幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC23-004",
    name: "鋼痕灼骨",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "鋼鐵烙印：累積 4 層鋼錠", effect: "ingot:4" },
      { sequence: 2, parentSequence: 1, label: "灼骨重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC23-005",
    name: "晨露淬火",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層回火", effect: "damage:2,temper:2" },
      { sequence: 2, parentSequence: 1, label: "淬火歸心：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC23-006",
    name: "廳頂鍛打",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "鋼鐵匯聚：累積 4 層鋼錠", effect: "ingot:4" },
      { sequence: 2, parentSequence: 1, label: "鍛打爆發：消耗全部鋼錠，每層造成 2 傷害", effect: "forge:1" }
    ]
  },
  {
    cardId: "DC23-007",
    name: "鍛廳夜鳴",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜鳴低垂：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC23-008",
    name: "寂靜鋼霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "鋼霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥霧見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC23-009",
    name: "鋼誓之鍛",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下鋼誓：累積 6 層鋼錠", effect: "ingot:6" },
      { sequence: 2, parentSequence: 1, label: "鋼誓鍛爆：消耗全部鋼錠每層 2 傷害，並造成 3 傷害", effect: "forge:1,damage:3" }
    ]
  }
];

export function findDc23Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC23_CARDS.find((card) => card.cardId === normalized);
}
