import type { OmniCardDef } from "./types.js";

/**
 * 第七卡池 DC07：回聲系列 — 回收/抽牌/治療，象彩重擊。
 */
export const DC07_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC07-001",
    name: "回聲與啟・Echo",
    cost: 1,
    color: "黑",
    rarity: "普通",
    category: "事件",
    choices: [
      { sequence: 1, label: "回收", effect: "recycle:1,draw:1" }
    ]
  },
  {
    cardId: "DC07-002",
    name: "守護回聲・Murmurs",
    cost: 2,
    color: "綠",
    rarity: "稀有",
    category: "事件",
    choices: [
      { sequence: 1, label: "治療", effect: "heal:3,recycle:1" }
    ]
  },
  {
    cardId: "DC07-003",
    name: "回響結界・Resonance",
    cost: 3,
    color: "橙",
    rarity: "貴重",
    category: "結界",
    choices: [
      { sequence: 1, label: "結界", effect: "armor:2,recycle:1" },
      { sequence: 2, parentSequence: 1, label: "共鳴", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC07-004",
    name: "永恆回聲・Eternal Echo",
    cost: 4,
    color: "藍",
    rarity: "貴重",
    category: "神器",
    choices: [
      { sequence: 1, label: "回聲", effect: "recycle:2,draw:2,heal:2" }
    ]
  }
];
