import type { OmniCardDef } from "./types.js";

/**
 * 第三波卡池 DC03：《星環回廊 · Astral Ring》
 *
 * 新機制（由 engine 支援）：
 * - lifesteal:N 出牌時回復 N 生命
 * - thorns:N 下次敵方攻擊時反彈 N 傷害
 * - combo:N 本回合第二張（含）以後出的卡才觸發的額外 N 傷害
 * - overload:N 若出牌後法力歸零，立即對敵方造成 N 傷害
 *
 *備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 對小數失衡放大成滿值直接敗北。
 */
export const DC03_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC03-001",
    name: "星環侍從",
    cost: 1,
    color: "赤",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "揮砍：造成 2 傷害", effect: "damage:2" },
      { sequence: 2, parentSequence: 1, label: "連拍：本回合已出過牌則再造成 2", effect: "combo:2" }
    ]
  },
  {
    cardId: "DC03-002",
    name: "夜梟獵手",
    cost: 2,
    color: "紫",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "夜襲：造成 2 傷害並回復 2 生命", effect: "damage:2,lifesteal:2" },
      { sequence: 2, parentSequence: 1, label: "強襲：造成 3 傷害並回復 3", effect: "damage:3,lifesteal:3" }
    ]
  },
  {
    cardId: "DC03-003",
    name: "荊棘星盾",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "築盾：獲得 3 護甲", effect: "armor:3" },
      { sequence: 2, parentSequence: 1, label: "荊棘：下次敵方攻擊反彈 3 傷害", effect: "thorns:3" }
    ]
  },
  {
    cardId: "DC03-004",
    name: "星圖連奏",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "連擊：本回合第二張起，額外造成 4 傷害", effect: "combo:4" },
      { sequence: 2, parentSequence: 1, label: "追加揮砍：造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC03-005",
    name: "過載星砲",
    cost: 4,
    color: "黃",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "星砲轟擊：造成 6 傷害", effect: "damage:6" },
      { sequence: 2, parentSequence: 1, label: "過載：若本次出牌後法力歸零，再造成 5 傷害", effect: "overload:5" }
    ]
  },
  {
    cardId: "DC03-006",
    name: "墜星事件",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "星體墜落：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "緊急應變：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC03-007",
    name: "星環難題",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "系統過熱：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "降溫處理：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC03-008",
    name: "環狀封印術",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "封印敵方：累積 2 封鎖", effect: "embargo:2" },
      { sequence: 2, parentSequence: 1, label: "完整解法：失衡 -0.4、熵 -4", effect: "remedy:0.4,entropy:-4" }
    ]
  },
  {
    cardId: "DC03-009",
    name: "星象觀測",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "觀測星象：累積 1 事件觸發", effect: "event_trigger:1" }
    ]
  }
];

export function findDc03Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC03_CARDS.find((card) => card.cardId === normalized);
}
