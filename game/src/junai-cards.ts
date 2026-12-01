import type { OmniCardDef } from "./types.js";

/**
 * 第二波卡池 DC02：《Jun.AI.Key 萬能元鑰 — 通觀層面》
 * 設計來源：Jun.AI.Key 技術實作藍圖（五層結構、10 色元素法則、事件/問題狀況/問題解決卡、熵減煉金）
 *
 * 新機制對應：
 * - color：10 色元素，場域色每回合輪轉（CARD_COLORS[turn % 10]），同色出牌數值效果 +1
 * - rarity：普通/稀有/貴重/聖骸，影響 buildDeck 牌庫權重（4/3/2/1）
 * - category：新增 事件 / 問題狀況 / 問題解決 三類
 * - 新效果：event_trigger（事件觸發計數）、imbalance（失衡，每回合依程度扣血，達 1.0 系統崩潰判負）、
 *   remedy（問題解決：降低失衡）、entropy（熵值，達 -10 觸發「熵減淨化」勝利）
 */

export const JUNAI_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "JAK-EV-01",
    name: "外部警報：SSH 連線逾時",
    cost: 0,
    color: "黑",
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "記錄事件並製造失衡", effect: "event_trigger:1,imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "升級為重大事件", effect: "event_trigger:1,imbalance:0.4,embargo:1" }
    ]
  },
  {
    cardId: "JAK-EV-02",
    name: "熵值監控異常",
    cost: 1,
    color: "紫",
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "異常事件上報", effect: "event_trigger:1,entropy:2,imbalance:0.2" }
    ]
  },
  {
    cardId: "JAK-PB-01",
    name: "代理通訊中斷",
    cost: 1,
    color: "藍",
    rarity: "普通",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "失衡加劇", effect: "imbalance:0.3" },
      { sequence: 2, parentSequence: 1, label: "關聯公理失效", effect: "imbalance:0.3,damage_self:2" }
    ]
  },
  {
    cardId: "JAK-PB-02",
    name: "驗證層鎖死",
    cost: 2,
    color: "靛",
    rarity: "稀有",
    category: "問題狀況",
    choices: [
      { sequence: 1, label: "鎖死造成重大失衡", effect: "imbalance:0.5,entropy:3" }
    ]
  },
  {
    cardId: "JAK-SL-01",
    name: "熵減煉金",
    cost: 2,
    color: "綠",
    rarity: "普通",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "重構流程降低熵", effect: "remedy:0.5,entropy:-3,draw:1" },
      { sequence: 2, parentSequence: 1, label: "永恆刻印", effect: "remedy:0.5,heal:2" }
    ]
  },
  {
    cardId: "JAK-SL-02",
    name: "問題狀況回收",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "回收問題卡並降低失衡", effect: "remedy:0.3,recycle:1" }
    ]
  },
  {
    cardId: "JAK-SL-03",
    name: "聖典共鳴",
    cost: 3,
    color: "黃",
    rarity: "貴重",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "共鳴淨化熵值", effect: "remedy:0.6,entropy:-4,mana:2" },
      { sequence: 2, parentSequence: 1, label: "代理織網重啟", effect: "remedy:0.4,draw:2,heal:2" }
    ]
  },
  {
    cardId: "JAK-UNI-01",
    name: "萬能監控體",
    cost: 3,
    color: "碧",
    rarity: "稀有",
    category: "單位",
    choices: [
      { sequence: 1, label: "監控掃描：護甲並反擊", effect: "armor:3,damage:1" },
      { sequence: 2, parentSequence: 1, label: "深度掃描加傷", effect: "damage:2" }
    ]
  },
  {
    cardId: "JAK-UNI-02",
    name: "蜂群協調中樞",
    cost: 2,
    color: "橙",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "協調攻防", effect: "damage:1,armor:1" }
    ]
  },
  {
    cardId: "JAK-ART-01",
    name: "元鑰神器",
    cost: 4,
    color: "赤",
    rarity: "聖骸",
    category: "神器",
    choices: [
      { sequence: 1, label: "元鑰顯現：傷害並降熵", effect: "damage:3,entropy:-2" },
      { sequence: 2, parentSequence: 1, label: "封緘壓制", effect: "embargo:1,damage:3,entropy:-2" }
    ]
  }
];

export function findJunaiCard(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return JUNAI_CARDS.find((card) => card.cardId === normalized);
}