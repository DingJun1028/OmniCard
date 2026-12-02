import type { OmniCardDef } from "./types.js";

/**
 * 普通基礎牌：奠定牌組結構的入門卡（六色各一張，費用皆 1）。
 */
export const BASIC_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "BASIC-001",
    name: "基礎打擊",
    cost: 1,
    color: "赤",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "基礎打擊", effect: "damage:1" }
    ]
  },
  {
    cardId: "BASIC-002",
    name: "基礎洞察",
    cost: 1,
    color: "橙",
    rarity: "普通",
    category: "資源",
    choices: [
      { sequence: 1, label: "基礎洞察", effect: "draw:1" }
    ]
  },
  {
    cardId: "BASIC-003",
    name: "基礎蓄能",
    cost: 1,
    color: "黃",
    rarity: "普通",
    category: "資源",
    choices: [
      { sequence: 1, label: "基礎蓄能", effect: "mana:1" }
    ]
  },
  {
    cardId: "BASIC-004",
    name: "基礎護甲",
    cost: 1,
    color: "綠",
    rarity: "普通",
    category: "神器",
    choices: [
      { sequence: 1, label: "基礎護甲", effect: "armor:1" }
    ]
  },
  {
    cardId: "BASIC-005",
    name: "基礎治癒",
    cost: 1,
    color: "青",
    rarity: "普通",
    category: "法術",
    choices: [
      { sequence: 1, label: "基礎治癒", effect: "heal:1" }
    ]
  },
  {
    cardId: "BASIC-006",
    name: "基礎疏通",
    cost: 1,
    color: "碧",
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "基礎疏通", effect: "recycle:1" }
    ]
  },
];

export function findBasicCard(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return BASIC_CARDS.find((card) => card.cardId === normalized);
}
