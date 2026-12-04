import type { OmniCardDef } from "./types.js";

/**
 * 第十卡池 DC10：《霜息谷 · Rime Hollow》（冰霜與防禦主題）
 *
 * 新關鍵字（由 engine 支援）：
 * - freeze:N 凍結敵方 N 次攻擊（敵方跳過攻擊）
 * - ward:N 結界抵擋 N 點傷害（累計，優先於護甲吸收）
 * - chill:N 寒蝕：敵方攻擊力永久 -N（最低 1）
 *
 * 備註：帶小數失衡（imbalance）的事件/問題卡刻意不設 color，
 * 避免場域同色 +1 把小數失衡放大成滿值直接敗北。
 */

export const DC10_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC10-001",
    name: "霜谷獵人",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "獵槍射擊：造成 3 傷害", effect: "damage:3" },
      { sequence: 2, parentSequence: 1, label: "寒蝕射擊：敵方攻擊力 -2", effect: "chill:2" }
    ]
  },
  {
    cardId: "DC10-002",
    name: "結界學徒",
    cost: 2,
    color: "碧",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "張開結界：抵擋 3 點傷害", effect: "ward:3" },
      { sequence: 2, parentSequence: 1, label: "護甲强化：獲得 2 護甲", effect: "armor:2" }
    ]
  },
  {
    cardId: "DC10-003",
    name: "冰裂長槍",
    cost: 2,
    color: "藍",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "刺骨突刺：造成 2 傷害並寒蝕 1", effect: "damage:2,chill:1" },
      { sequence: 2, parentSequence: 1, label: "連刺：再造成 2 傷害", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC10-004",
    name: "霜息寒靈",
    cost: 3,
    color: "靛",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "凍結吐息：敵方跳過 1 次攻擊", effect: "freeze:1" },
      { sequence: 2, parentSequence: 1, label: "冰爪揮擊：造成 3 傷害", effect: "damage:3" }
    ]
  },
  {
    cardId: "DC10-005",
    name: "吹雪陷阱",
    cost: 3,
    color: "青",
    rarity: "稀有",
    category: "法術",
    choices: [
      { sequence: 1, label: "設下冰陷：敵方跳過 1 次攻擊並寒蝕 2", effect: "freeze:1,chill:2" },
      { sequence: 2, parentSequence: 1, label: "結界覆冰：抵擋 2 點傷害", effect: "ward:2" }
    ]
  },
  {
    cardId: "DC10-006",
    name: "極寒之結",
    cost: 4,
    color: "藍",
    rarity: "貴重",
    category: "結界",
    choices: [
      { sequence: 1, label: "絕對零度結界：抵擋 5 點傷害", effect: "ward:5" },
      { sequence: 2, parentSequence: 1, label: "冰封打擊：敵方跳過 1 次攻擊並造成 2 傷害", effect: "freeze:1,damage:2" }
    ]
  },
  {
    cardId: "DC10-007",
    name: "山崩雪落",
    cost: 0,
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "雪崩突發：熵 +3、失衡 +0.2", effect: "entropy:3,imbalance:0.2" },
      { sequence: 2, parentSequence: 1, label: "鏟雪應變：解決 0.2 失衡", effect: "remedy:0.2" }
    ]
  },
  {
    cardId: "DC10-008",
    name: "霜谷迷途",
    cost: 1,
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "旅人迷路：失衡 +0.3", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "點燃路標：失衡 -0.3", effect: "remedy:0.3" }
    ]
  },
  {
    cardId: "DC10-009",
    name: "封谷之令",
    cost: 3,
    color: "黑",
    rarity: "聖骸",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "下令封谷：累積 4 封鎖並寒蝕敵方 2", effect: "embargo:4,chill:2" },
      { sequence: 2, parentSequence: 1, label: "破冰平亂：失衡 -0.4、熵 -3、結界抵擋 3", effect: "remedy:0.4,entropy:-3,ward:3" }
    ]
  }
];

export function findDc10Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC10_CARDS.find((card) => card.cardId === normalized);
}
