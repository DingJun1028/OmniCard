import type { OmniCardDef } from "./types.js";

/**
 * 第十三卡池 DC13：《琉璃海灣 · Glassmere Bay》（水・鏡・潮汐主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - tide:N 潮汐：累積 N 層，本回合結束時每層抽 1 張牌並清零
 * - mirror:N 鏡映：累積 N 層，本回合每打出 1 張牌額外造成 1 點鏡傷並消耗 1 層
 * - veil:N 幕障：累積 N 層；敵方每次攻擊時每層抵擋 1 點傷害並消耗
 *
 * 備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成滿值直接敗北。
 */

export const DC13_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC13-001",
    name: "潮汐拾貝",
    cost: 1,
    color: "橙",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "潮起拾貝：本回合結束抽 2 張牌", effect: "tide:2" },
      { sequence: 2, parentSequence: 1, label: "貝刃刺擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC13-002",
    name: "鏡面漣漪",
    cost: 2,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "鏡映三重：下 3 張牌各額外造成 1 鏡傷", effect: "mirror:3" },
      { sequence: 2, parentSequence: 1, label: "漣漪之咬：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC13-003",
    name: "幕障晨霧",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "晨霧垂幕：累積 3 層幕障", effect: "veil:3" },
      { sequence: 2, parentSequence: 1, label: "涉水而行：抽 2 張牌", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC13-004",
    name: "琉璃水母",
    cost: 3,
    color: "碧",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "潮汐湧動：本回合結束抽 3 張牌", effect: "tide:3" },
      { sequence: 2, parentSequence: 1, label: "觸手鞭擊：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC13-005",
    name: "鏡廳倒影",
    cost: 3,
    color: "紫",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "倒影成雙：造成 2 傷害，下 2 張牌各 1 鏡傷", effect: "damage:2,mirror:2" },
      { sequence: 2, parentSequence: 1, label: "霧幕護身：累積 2 層幕障", effect: "veil:2" }
    ]
  },
  {
    cardId: "DC13-006",
    name: "深海鏡淵",
    cost: 4,
    color: "靛",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "淵鏡映月：下 3 張牌各額外造成 1 鏡傷", effect: "mirror:3" },
      { sequence: 2, parentSequence: 1, label: "深潮湧升：本回合結束抽 2 張牌", effect: "tide:2" }
    ]
  },
  {
    cardId: "DC13-007",
    name: "漁火夜潮",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "夜潮突漲：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "退潮理網：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC13-008",
    name: "暗流漩渦",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "漩渦暗湧：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "劃槳脫險：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC13-009",
    name: "海鏡之盟",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "立下海盟：累積 5 封鎖", effect: "embargo:5" },
      { sequence: 2, parentSequence: 1, label: "潮平浪息：失衡 -0.4、熵 -3、回復 2 生命", effect: "remedy:0.4,entropy:-3,heal:2" }
    ]
  }
];

export function findDc13Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC13_CARDS.find((card) => card.cardId === normalized);
}
