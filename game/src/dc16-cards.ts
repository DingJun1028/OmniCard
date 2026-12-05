import type { OmniCardDef } from "./types.js";

/**
 * 第十六卡池 DC16：《蒼穹風暴 · Stormspire》（風暴主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - gust:N 陣風：累積 N 層；每回合結束抽 N 張卡，然後清零
 * - gale:N 狂風：累積 N 層；敵方攻擊時每層抵擋 1 傷害並消耗 1 層
 * - tempest:N 雷霆風暴：立即消耗全部狂風層，每層造成 2 點傷害（+N 基礎傷害）
 *
 *備註：小數失衡（imbalance）的事件/問題卡刻意不設 color，避免場域同色 +1 把小數失衡放大成直接打敗。
 */

export const DC16_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC16-001",
    name: "捲起沙塵",
    cost: 1,
    color: "黃",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "陣風：本回合結束抽 2 張卡", effect: "gust:2" },
      { sequence: 2, parentSequence: 1, label: "沙石拍打：造成 1 傷害", effect: "damage:1" }
    ]
  },
  {
    cardId: "DC16-002",
    name: "風障結界",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "築起風障：累積 2 層狂風", effect: "gale:2" },
      { sequence: 2, parentSequence: 1, label: "微風拂面：治療 1 生命", effect: "heal:1" }
    ]
  },
  {
    cardId: "DC16-003",
    name: "狂風呼嘯",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "陣風呼嘯：本回合結束抽 3 張卡", effect: "gust:3" },
      { sequence: 2, parentSequence: 1, label: "風刃切割：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC16-004",
    name: "風眼標記",
    cost: 2,
    color: "綠",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "標記風眼：累積 2 層狂風", effect: "gale:2" },
      { sequence: 2, parentSequence: 1, label: "引爆風暴：消耗全部狂風，每層 +2 傷害", effect: "tempest:1" }
    ]
  },
  {
    cardId: "DC16-005",
    name: "氣流渦旋",
    cost: 3,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "深層氣流：本回合結束抽 3 張卡", effect: "gust:3" },
      { sequence: 2, parentSequence: 1, label: "充能氣旋：獲得 2 法力", effect: "mana:2" }
    ]
  },
  {
    cardId: "DC16-006",
    name: "雷霆風暴",
    cost: 3,
    color: "黑",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "雷霆風暴：消耗全部狂風層，每層 +2 傷害", effect: "tempest:3" },
      { sequence: 2, parentSequence: 1, label: "殘風：累積 2 層陣風", effect: "gust:2" }
    ]
  },
  {
    cardId: "DC16-007",
    name: "風暴守衛",
    cost: 4,
    color: "橙",
    rarity: "貴重",
    category: "單位",
    choices: [
      { sequence: 1, label: "風暴護盾：累積 4 層狂風 + 獲得 2 護甲", effect: "gale:4,armor:2" },
      { sequence: 2, parentSequence: 1, label: "重風錘擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC16-008",
    name: "雲端祭司",
    cost: 2,
    color: "黃",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "雲端祈福：累積 1 層陣風 + 1 層狂風", effect: "gust:1,gale:1" },
      { sequence: 2, parentSequence: 1, label: "祈福回饋：抽 1 張卡", effect: "draw:1" }
    ]
  },
  {
    cardId: "DC16-009",
    name: "風暴主神·Tempestus",
    cost: 6,
    color: "黑",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "天風怒號：累積 6 層狂風", effect: "gale:6" },
      { sequence: 2, parentSequence: 1, label: "毀天滅地：消耗全部狂風，每層 +2 傷害", effect: "tempest:6" }
    ]
  }
];

export function findDc16Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC16_CARDS.find((card) => card.cardId === normalized);
}
