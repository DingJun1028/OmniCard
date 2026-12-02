import type { OmniCardDef } from "./types.js";

/**
 * 第三卡池 DC03：OMNI-CANON 聖典系列（十大原型，見 game/design/12大萬能-OMNI-CANON.pdf）。
 * 每張卡對應一個場地色（CARD_COLORS 輪轉），效果只使用 engine 支援的 token。
 */
export const DC03_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC03-001",
    name: "奧米之基·OmniBase",
    cost: 2,
    color: "赤",
    rarity: "聖典",
    category: "資源",
    choices: [
      { sequence: 1, label: "抽取基礎資料", effect: "draw:2" },
      { sequence: 2, parentSequence: 1, label: "轉換為法力", effect: "mana:2" }
    ]
  },
  {
    cardId: "DC03-002",
    name: "記憶迴廊·Memory",
    cost: 3,
    color: "橙",
    rarity: "聖典",
    category: "事件",
    choices: [
      { sequence: 1, label: "回收棄牌", effect: "recycle:3" },
      { sequence: 2, parentSequence: 1, label: "記錄事件", effect: "event_trigger:2" }
    ]
  },
  {
    cardId: "DC03-003",
    name: "時間軸·Time",
    cost: 3,
    color: "黃",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "推進時序：抽牌並輕擊", effect: "draw:2,damage:2" },
      { sequence: 2, parentSequence: 1, label: "穩定時序：降低熵值", effect: "entropy:-3" }
    ]
  },
  {
    cardId: "DC03-004",
    name: "元件·Component",
    cost: 4,
    color: "綠",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "構築護甲", effect: "armor:3" },
      { sequence: 2, parentSequence: 1, label: "強化結構：本回合減傷", effect: "damage_reduce:2" }
    ]
  },
  {
    cardId: "DC03-005",
    name: "標籤·Tag",
    cost: 2,
    color: "青",
    rarity: "聖典",
    category: "事件",
    choices: [
      { sequence: 1, label: "標記敵方並觸發事件", effect: "embargo:2,event_trigger:1" }
    ]
  },
  {
    cardId: "DC03-006",
    name: "證據·Evidence",
    cost: 3,
    color: "碧",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "呈上證據：解決失衡並抽牌", effect: "remedy:0.6,draw:2" }
    ]
  },
  {
    cardId: "DC03-007",
    name: "代理·Agent",
    cost: 5,
    color: "藍",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "代理出擊：傷害並護甲", effect: "damage:3,armor:3" },
      { sequence: 2, parentSequence: 1, label: "全力代理：更高傷害", effect: "damage:5" }
    ]
  },
  {
    cardId: "DC03-008",
    name: "匯流排·Bus",
    cost: 4,
    color: "靛",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "排程資源：法力並回收", effect: "mana:3,recycle:2" }
    ]
  },
  {
    cardId: "DC03-009",
    name: "閘道·Gateway",
    cost: 6,
    color: "紫",
    rarity: "聖典",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "封鎖通道：累積封終", effect: "embargo:3" },
      { sequence: 2, parentSequence: 1, label: "封終門檻：達 4 層直接勝利", effect: "lockout_win:4" }
    ]
  },
  {
    cardId: "DC03-010",
    name: "進化·Evolution",
    cost: 8,
    color: "黑",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "爆發進化：高傷害並降低熵值，但自傷", effect: "damage:6,entropy:-4,damage_self:1" },
      { sequence: 2, parentSequence: 1, label: "穩定進化：護甲並回復", effect: "armor:6,heal:3" }
    ]
  },
  {
    cardId: "DC03-011",
    name: "程式介面·API",
    cost: 3,
    color: "青",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "呼叫介面：抽牌並觸發事件", effect: "draw:2,event_trigger:1" },
      { sequence: 2, parentSequence: 1, label: "快取回應：再抽 1 張", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC03-012",
    name: "療癒·Healing",
    cost: 5,
    color: "綠",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "治癒波動：回復生命並降低熵值", effect: "heal:6,entropy:-3" },
      { sequence: 2, parentSequence: 1, label: "深層修復：額外回復並解決失衡", effect: "heal:3,remedy:0.6" }
    ]
  }
];

export function findDc03Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC03_CARDS.find((card) => card.cardId === normalized);
}
