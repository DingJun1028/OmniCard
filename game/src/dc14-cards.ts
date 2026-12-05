import type { OmniCardDef } from "./types.js";

/**
 * 第十四卡池 DC14：《星殞谷 · Meteorvale》（隕星墜落主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - meteor:N 隕星：累積 N 層；每回合結束對敵方造成 N 點傷害，然後清零
 * - charge:N 充能：累積 N 層；每回合結束恢復 N 點法力（上限 maxMana），然後清零
 * - nova:N 新星爆發：立即消耗全部隕星層，每層額外造成 2 點傷害（+N 基礎傷害）
 *
 *備註：小數失衡（imbalance）的事件/問題卡刻意不設 color，避免場域同色 +1 把小數失衡放大成直接打敗。
 */

export const DC14_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC14-001",
    name: "星隕碎片",
    cost: 1,
    color: "赤",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "隕星累積：本回合結束造成 2 傷害", effect: "meteor:2" },
      { sequence: 2, parentSequence: 1, label: "碎片撞擊：造成 1 傷害", effect: "damage:1" }
    ]
  },
  {
    cardId: "DC14-002",
    name: "充能水晶",
    cost: 1,
    color: "黃",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "充能：本回合結束恢復 2 法力", effect: "charge:2" },
      { sequence: 2, parentSequence: 1, label: "結晶閃光：抽 1 張卡", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC14-003",
    name: "星火墜落",
    cost: 2,
    color: "橙",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "隕星累積：本回合結束造成 3 傷害", effect: "meteor:3" },
      { sequence: 2, parentSequence: 1, label: "火花四濺：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC14-004",
    name: "隕星瞄準",
    cost: 2,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "標記隕星：累積 2 層", effect: "meteor:2" },
      { sequence: 2, parentSequence: 1, label: "引爆：消耗全部隕星，每層 +2 傷害", effect: "nova:1" }
    ]
  },
  {
    cardId: "DC14-005",
    name: "星能反應爐",
    cost: 3,
    color: "藍",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "深度充能：本回合結束恢復 3 法力", effect: "charge:3" },
      { sequence: 2, parentSequence: 1, label: "能量溢出：立即獲得 2 法力", effect: "mana:2" }
    ]
  },
  {
    cardId: "DC14-006",
    name: "新星爆發",
    cost: 3,
    color: "黑",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "新星爆發：消耗全部隕星層，每層 +2 傷害", effect: "nova:3" },
      { sequence: 2, parentSequence: 1, label: "殘餘星火：累積 2 層隕星", effect: "meteor:2" }
    ]
  },
  {
    cardId: "DC14-007",
    name: "墜星守衛",
    cost: 4,
    color: "綠",
    rarity: "貴重",
    category: "單位",
    choices: [
      { sequence: 1, label: "隕星護盾：累積 4 層 + 獲得 2 護甲", effect: "meteor:4,armor:2" },
      { sequence: 2, parentSequence: 1, label: "重錘墜擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC14-008",
    name: "流星祭司",
    cost: 2,
    color: "青",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "星軌祈福：累積 1 層隕星 + 充能 1 層", effect: "meteor:1,charge:1" },
      { sequence: 2, parentSequence: 1, label: "祈福回饋：抽 1 張卡", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC14-009",
    name: "星殞主神·Meteorax",
    cost: 6,
    color: "黑",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "天墜：累積 6 層隕星", effect: "meteor:6" },
      { sequence: 2, parentSequence: 1, label: "星殞審判：消耗全部隕星，每層 +2 傷害", effect: "nova:6" }
    ]
  }
];

export function findDc14Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC14_CARDS.find((card) => card.cardId === normalized);
}
