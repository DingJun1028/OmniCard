import type { OmniCardDef } from "./types.js";

/**
 * 第四卡池 DC04：深淸系列（四張）。
 */
export const DC04_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC04-001",
    name: "深淸凝視・Gaze",
    cost: 1,
    color: "黑",
    rarity: "普通",
    category: "單位",
    choices: [
      { sequence: 1, label: "凝視", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC04-002",
    name: "深淸低語・Whisper",
    cost: 1,
    color: "紫",
    rarity: "普通",
    category: "資源",
    choices: [
      { sequence: 1, label: "低語", effect: "draw:1,mana:1" }
    ]
  },
  {
    cardId: "DC04-003",
    name: "深淸壁壘・Bulwark",
    cost: 2,
    color: "藍",
    rarity: "稀有",
    category: "結界",
    choices: [
      { sequence: 1, label: "壁壘", effect: "armor:3,damage_reduce:1" }
    ]
  },
  {
    cardId: "DC04-004",
    name: "深淸領主・Overlord",
    cost: 3,
    color: "黑",
    rarity: "稀有",
    category: "事件",
    choices: [
      { sequence: 1, label: "支配", effect: "damage:3,embargo:1" },
      { sequence: 2, parentSequence: 1, label: "穿刺深淸", effect: "piercing:3" }
    ]
  }
];
