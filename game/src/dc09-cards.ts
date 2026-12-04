import type { OmniCardDef } from "./types.js";

/**
 * 第九卡池 DC09：《燼痕港 · Ember Harbor》（火焰與收割主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - shatter:N 破除敵方護盾 N 點，溢出部分直接傷害敵方生命
 * - execute:X 敵方生命百分比低於等於 X 時直接擊殺（X 為小數，如 0.3 = 30%）
 * - burn:N 累積燃燒 N 點，於下回合開始時一次爆發
 *
 * 備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成滿值直接敗北。
 */

export const DC09_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC09-001",
    name: "碼頭苦力",
    cost: 1,
    color: "橙",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "重拳：造成 3 傷害", effect: "damage:3" },
      { sequence: 2, parentSequence: 1, label: "碎甲橫掃：破除 2 護盾，溢出直擊", effect: "shatter:2" }
    ]
  },
  {
    cardId: "DC09-002",
    name: "港口火把手",
    cost: 2,
    color: "赤",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "縱火：點燃敵方 3 點燃燒", effect: "burn:3" },
      { sequence: 2, parentSequence: 1, label: "火上加油：再點燃 2 點", effect: "burn:2" }
    ]
  },
  {
    cardId: "DC09-003",
    name: "鑄甲殘片",
    cost: 2,
    color: "黃",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "敲碎甲冑：破除敵方 4 護盾，溢出直擊生命", effect: "shatter:4" },
      { sequence: 2, parentSequence: 1, label: "補刀：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC09-004",
    name: "焦土收割者",
    cost: 3,
    color: "赤",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "收割：敵方血量低於 30% 時直接擊殺", effect: "execute:0.3" },
      { sequence: 2, parentSequence: 1, label: "揮砍：造成 4 傷害", effect: "damage:4" }
    ]
  },
  {
    cardId: "DC09-005",
    name: "港灣烈焰",
    cost: 3,
    color: "橙",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "烈焰轟炸：造成 4 傷害並點燃 3", effect: "damage:4,burn:3" },
      { sequence: 2, parentSequence: 1, label: "延燒：再點燃 3 點", effect: "burn:3" }
    ]
  },
  {
    cardId: "DC09-006",
    name: "碎盾重錘",
    cost: 4,
    color: "黃",
    rarity: "貴重",
    category: "法術",
    choices: [
      { sequence: 1, label: "毀滅打擊：破除 6 護盾，溢出直擊生命", effect: "shatter:6" },
      { sequence: 2, parentSequence: 1, label: "斬殺機會：敵方血量低於 25% 直接擊殺", effect: "execute:0.25" }
    ]
  },
  {
    cardId: "DC09-007",
    name: "燼痕港大火",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "港口起火：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "救火應變：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC09-008",
    name: "碼頭騷亂",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "群眾鬧事：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "鎮壓：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC09-009",
    name: "封港令",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "下令封港：累積 4 封鎖並造成 2 傷害", effect: "embargo:4,damage:2" },
      { sequence: 2, parentSequence: 1, label: "平息事態：失衡 -0.4、熵 -3、造成 2 傷害", effect: "remedy:0.4,entropy:-3,damage:2" }
    ]
  }
];

export function findDc09Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC09_CARDS.find((card) => card.cardId === normalized);
}
