import type { OmniCardDef } from "./types.js";

/**
 * 第五卡池 DC05：十大英雄主神（全部為最高稀有度「聖典」）。
 */
export const HERO_GOD_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC05-001",
    name: "炎帝・Ignis",
    cost: 3,
    color: "赤",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "烈燃", effect: "damage:4" },
      { sequence: 2, parentSequence: 1, label: "轉刺", effect: "piercing:2" }
    ]
  },
  {
    cardId: "DC05-002",
    name: "海神・Tide",
    cost: 3,
    color: "青",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "潮海", effect: "heal:3,draw:1" },
      { sequence: 2, parentSequence: 1, label: "怒潪", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC05-003",
    name: "雷神・Zeus",
    cost: 3,
    color: "黃",
    rarity: "聖典",
    category: "事件",
    choices: [
      { sequence: 1, label: "閃霆", effect: "damage:3,embargo:1" },
      { sequence: 2, parentSequence: 1, label: "神罸", effect: "piercing:2" }
    ]
  },
  {
    cardId: "DC05-004",
    name: "森王・Sylvan",
    cost: 3,
    color: "綠",
    rarity: "聖典",
    category: "結界",
    choices: [
      { sequence: 1, label: "森護", effect: "armor:3,heal:2" },
      { sequence: 2, parentSequence: 1, label: "豐收", effect: "draw:2" }
    ]
  },
  {
    cardId: "DC05-005",
    name: "劍聖・Blade",
    cost: 2,
    color: "碧",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "拔劍", effect: "damage:3" },
      { sequence: 2, parentSequence: 1, label: "必殺", effect: "damage:2,piercing:1" }
    ]
  },
  {
    cardId: "DC05-006",
    name: "星佔・Astro",
    cost: 2,
    color: "藍",
    rarity: "聖典",
    category: "資源",
    choices: [
      { sequence: 1, label: "觀星", effect: "draw:2,mana:1" },
      { sequence: 2, parentSequence: 1, label: "星殹", effect: "damage:2" }
    ]
  },
  {
    cardId: "DC05-007",
    name: "魅魔・Succubus",
    cost: 3,
    color: "紫",
    rarity: "聖典",
    category: "事件",
    choices: [
      { sequence: 1, label: "魅惑", effect: "damage:2,mana_drain:1" },
      { sequence: 2, parentSequence: 1, label: "饗食", effect: "heal:2" }
    ]
  },
  {
    cardId: "DC05-008",
    name: "死神・Reaper",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "單位",
    choices: [
      { sequence: 1, label: "收割", effect: "damage:5" },
      { sequence: 2, parentSequence: 1, label: "永痕", effect: "piercing:3" }
    ]
  },
  {
    cardId: "DC05-009",
    name: "光明神・Sol",
    cost: 3,
    color: "橙",
    rarity: "聖典",
    category: "神器",
    choices: [
      { sequence: 1, label: "治療", effect: "heal:4" },
      { sequence: 2, parentSequence: 1, label: "熾陽", effect: "damage:3" }
    ]
  },
  {
    cardId: "DC05-010",
    name: "混沌神・Chaos",
    cost: 4,
    color: "靛",
    rarity: "聖典",
    category: "問題解決",
    choices: [
      { sequence: 1, label: "混沌", effect: "damage:2,embargo:2" },
      { sequence: 2, parentSequence: 1, label: "崩潰", effect: "draw:2,damage:2" }
    ]
  }
];
