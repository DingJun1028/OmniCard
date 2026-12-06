import type { OmniCardDef } from "./types.js";

/**
 * 第十七卡池 DC17：《霜淵裂谷 · Frostchasm》（冰霜·侵蝕·爆發主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - frost:N 霜蝕：累積 N 層，本回合結束對敵方造成 N 傷害並清零
 * - thaw:N 融雪：累積 N 層，本回合結束回復 N 生命並清零
 * - avalanche:N 雪崩：消耗全部 frost 層數，每層額外造成 2 傷害
 *
 * 警告：並小心數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成直接敗北值直搗黃龍。
 */

export const DC17_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC17-001",
    name: "霜刃凝結",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "霜蝕凝結：累積 2 層霜蝕", effect: "frost:2" },
      { sequence: 2, parentSequence: 1, label: "凝霜斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC17-002",
    name: "融雪春泉",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "春泉湧動：累積 3 層融雪", effect: "thaw:3" },
      { sequence: 2, parentSequence: 1, label: "暖流沐浴：回復 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC17-003",
    name: "冰崖崩雪",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "崩雪墜落：累積 3 層霜蝕", effect: "frost:3" },
      { sequence: 2, parentSequence: 1, label: "雪幕視野：抽 1 張牌", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC17-004",
    name: "霜痕侵骨",
    cost: 3,
    color: "黃",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "寒氣侵蝕：累積 4 層霜蝕", effect: "frost:4" },
      { sequence: 2, parentSequence: 1, label: "凍骨重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC17-005",
    name: "曙光解凍",
    cost: 3,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨光灑落：造成 2 傷害、累積 2 層融雪", effect: "damage:2,thaw:2" },
      { sequence: 2, parentSequence: 1, label: "冰河解凍：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC17-006",
    name: "深淵雪崩",
    cost: 4,
    color: "碧",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "積雪崩塌：累積 4 層霜蝕", effect: "frost:4" },
      { sequence: 2, parentSequence: 1, label: "雪崩爆發：消耗全部霜蝕，每層造成 2 傷害", effect: "avalanche:1" }
    ]
  },
  {
    cardId: "DC17-007",
    name: "黑冰夜幕",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜幕低垂：燒 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "寂靜禱告：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC17-008",
    name: "靜寂風雪",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "風雪迷眼：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "撥雲見月：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC17-009",
    name: "霜淵之誓",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下霜誓：累積 6 層霜蝕", effect: "frost:6" },
      { sequence: 2, parentSequence: 1, label: "霜淵怒爆：消耗全部霜蝕每層 2 傷害，並造成 3 傷害", effect: "avalanche:1,damage:3" }
    ]
  }
];

export function findDc17Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC17_CARDS.find((card) => card.cardId === normalized);
}
