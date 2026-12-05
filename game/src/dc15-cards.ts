import type { OmniCardDef } from "./types.js";

/**
 * 第十五卡池 DC15：《詛咒石窟 · Hexvault》（詛咒主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - curse:N 詛咒：累積 N 層；每回合結束對敵方造成 N 點傷害，層數保留（持續疊加）
 * - soul:N 靈魂：累積 N 層；每回合結束回復 N 點生命，然後清零
 * - hex:N 惡咒爆發：立即消耗全部詛咒層，每層造成 2 點傷害（+N 基礎傷害）
 *
 *備註：小數失衡（imbalance）的事件/問題卡刻意不設 color，避免場域同色 +1 把小數失衡放大成直接打敗。
 */

export const DC15_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC15-001",
    name: "咒紋碎石",
    cost: 1,
    color: "紫",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "下咒：累積 2 層詛咒", effect: "curse:2" },
      { sequence: 2, parentSequence: 1, label: "碎石砸落：造成 1 傷害", effect: "damage:1" }
    ]
  },
  {
    cardId: "DC15-002",
    name: "幽魂燭火",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "聚魂：本回合結束回復 2 生命", effect: "soul:2" },
      { sequence: 2, parentSequence: 1, label: "燭光搖曳：抽 1 張卡", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC15-003",
    name: "腐蝕之霧",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "毒霧瀰漫：累積 3 層詛咒", effect: "curse:3" },
      { sequence: 2, parentSequence: 1, label: "腐蝕噴吐：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC15-004",
    name: "咒印烙印",
    cost: 2,
    color: "黑",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "烙下咒印：累積 2 層詛咒", effect: "curse:2" },
      { sequence: 2, parentSequence: 1, label: "引爆惡咒：消耗全部詛咒，每層 +2 傷害", effect: "hex:1" }
    ]
  },
  {
    cardId: "DC15-005",
    name: "靈界汲取",
    cost: 3,
    color: "藍",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "深層汲取：本回合結束回復 3 生命", effect: "soul:3" },
      { sequence: 2, parentSequence: 1, label: "生命湧泉：立即治療 2 生命", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC15-006",
    name: "惡咒爆發",
    cost: 3,
    color: "黑",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "惡咒爆發：消耗全部詛咒層，每層 +2 傷害", effect: "hex:3" },
      { sequence: 2, parentSequence: 1, label: "餘燼詛咒：累積 2 層詛咒", effect: "curse:2" }
    ]
  },
  {
    cardId: "DC15-007",
    name: "咒刃侍衛",
    cost: 4,
    color: "赤",
    rarity: "貴重",
    category: "單位",
    choices: [
      { sequence: 1, label: "詛咒護甲：累積 4 層詛咒 + 獲得 2 護甲", effect: "curse:4,armor:2" },
      { sequence: 2, parentSequence: 1, label: "咒刃斬擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC15-008",
    name: "招魂祭司",
    cost: 2,
    color: "黃",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "招魂禱告：累積 1 層詛咒 + 聚魂 1 層", effect: "curse:1,soul:1" },
      { sequence: 2, parentSequence: 1, label: "亡者低語：抽 1 張卡", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC15-009",
    name: "咒神·Hexara",
    cost: 6,
    color: "黑",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "天譴：累積 6 層詛咒", effect: "curse:6" },
      { sequence: 2, parentSequence: 1, label: "終末審判：消耗全部詛咒，每層 +2 傷害", effect: "hex:6" }
    ]
  }
];

export function findDc15Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC15_CARDS.find((card) => card.cardId === normalized);
}
