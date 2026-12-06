import type { OmniCardDef } from "./types.js";

/**
 * 第十八卡池 DC18：《毒瘴幽沼 · Venomfen》（毒·侵蝕·爆發主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - venom:N 毒液：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - antidote:N 解毒：累積 N 層，本回合結束回復 N 生命並清零
 * - plague:N 瘟疫：消耗全部 venom 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC18_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC18-001",
    name: "毒牙凝液",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "毒液凝結：累積 2 層毒液", effect: "venom:2" },
      { sequence: 2, parentSequence: 1, label: "毒牙撕咬：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC18-002",
    name: "解毒甘泉",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "甘泉湧動：累積 3 層解毒", effect: "antidote:3" },
      { sequence: 2, parentSequence: 1, label: "聖泉沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC18-003",
    name: "瘴氣瀰漫",
    cost: 2,
    color: "紫",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "毒霧瀰漫：累積 3 層毒液", effect: "venom:3" },
      { sequence: 2, parentSequence: 1, label: "毒霧視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC18-004",
    name: "毒痕噬骨",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "毒液侵蝕：累積 4 層毒液", effect: "venom:4" },
      { sequence: 2, parentSequence: 1, label: "噬骨重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC18-005",
    name: "春露解毒",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨露灑落：造成 2 傷害、累積 2 層解毒", effect: "damage:2,antidote:2" },
      { sequence: 2, parentSequence: 1, label: "毒沼解清：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC18-006",
    name: "沼底瘟疫",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "毒沼翻湧：累積 4 層毒液", effect: "venom:4" },
      { sequence: 2, parentSequence: 1, label: "瘟疫爆發：消耗全部毒液，每層造成 2 傷害", effect: "plague:1" }
    ]
  },
  {
    cardId: "DC18-007",
    name: "黑沼夜瘴",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜瘴低垂：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC18-008",
    name: "寂靜毒霧",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "毒霧迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥霧見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC18-009",
    name: "瘟疫之誓",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下毒誓：累積 6 層毒液", effect: "venom:6" },
      { sequence: 2, parentSequence: 1, label: "瘟疫怒爆：消耗全部毒液每層 2 傷害，並造成 3 傷害", effect: "plague:1,damage:3" }
    ]
  }
];

export function findDc18Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC18_CARDS.find((card) => card.cardId === normalized);
}
