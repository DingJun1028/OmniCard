import type { OmniCardDef } from "./types.js";

/**
 * 第十二卡池 DC12：《幽林深淵 · Gloomfen》（毒・回復・抽牌主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - bloom:N 繁花：累積 N 層，本回合結束時回復 N 生命並清零
 * - spore:N 孢粉：累積 N 層；敵方每次攻擊時中毒 1 層並消耗 1 層
 * - root:N 纏根：打出的下 N 張牌各抽 1 張
 *
 * 備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成滿值直接敗北。
 */

export const DC12_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC12-001",
    name: "幽林漫遊者",
    cost: 1,
    color: "橙",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "繁花初綻：本回合結束回復 2 生命", effect: "bloom:2" },
      { sequence: 2, parentSequence: 1, label: "荊棘揮擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC12-002",
    name: "毒沼孢子",
    cost: 2,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "播撒孢粉：累積 3 層孢粉", effect: "spore:3" },
      { sequence: 2, parentSequence: 1, label: "腐蝕之咬：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC12-003",
    name: "纏根步道",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "紮下深根：下 3 張牌各抽 1 張", effect: "root:3" },
      { sequence: 2, parentSequence: 1, label: "抽芽打擊：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC12-004",
    name: "花叢守衛",
    cost: 3,
    color: "碧",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "繁花綻放：本回合結束回復 2 生命", effect: "bloom:2" },
      { sequence: 2, parentSequence: 1, label: "花錘重擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC12-005",
    name: "毒霧漫林",
    cost: 3,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "毒霧瀰漫：造成 2 傷害並累積 2 層孢粉", effect: "damage:2,spore:2" },
      { sequence: 2, parentSequence: 1, label: "根系纏繞：下 2 張牌各抽 1 張", effect: "root:2" }
    ]
  },
  {
    cardId: "DC12-006",
    name: "深淵花叢",
    cost: 4,
    color: "靛",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "孢粉風暴：累積 4 層孢粉", effect: "spore:4" },
      { sequence: 2, parentSequence: 1, label: "百花齊放：本回合結束回復 3 生命", effect: "bloom:3" }
    ]
  },
  {
    cardId: "DC12-007",
    name: "林間迷霧",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "迷霧籠罩：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "撥雲見月：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC12-008",
    name: "枯枝纏足",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "枯枝纏繞：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "掙脫束縛：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC12-009",
    name: "幽林之盟",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下林盟：累積 5 封鎖", effect: "embargo:5" },
      { sequence: 2, parentSequence: 1, label: "叢林平災：失衡 -0.4、熵 -3、回復 2 生命", effect: "remedy:0.4,entropy:-3,heal:2" }
    ]
  }
];

export function findDc12Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC12_CARDS.find((card) => card.cardId === normalized);
}
