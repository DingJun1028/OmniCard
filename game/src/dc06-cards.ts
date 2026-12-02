import type { OmniCardDef } from "./types.js";

/**
 * 第六卡池 DC06：巡檢系列（鵬洛客）— 永恆覺醒的對戰化：稽核敵人、修正偏差、封印審問。
 */
export const DC06_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC06-001",
    name: "巡檢見習・Gaze",
    cost: 1,
    color: "赤",
    rarity: "普通",
    category: "鵬洛客",
    choices: [
      { sequence: 1, label: "稽核", effect: "damage:1,draw:1" }
    ]
  },
  {
    cardId: "DC06-002",
    name: "偏差修正・Remedy",
    cost: 2,
    color: "青",
    rarity: "稀有",
    category: "鵬洛客",
    choices: [
      { sequence: 1, label: "修正", effect: "armor:2,remedy:1" }
    ]
  },
  {
    cardId: "DC06-003",
    name: "封印審問・Trial",
    cost: 3,
    color: "紫",
    rarity: "貴重",
    category: "鵬洛客",
    choices: [
      { sequence: 1, label: "審問", effect: "embargo:2" },
      { sequence: 2, parentSequence: 1, label: "定讞", effect: "lockout_win" }
    ]
  },
  {
    cardId: "DC06-004",
    name: "永恆覺醒審判・Eternal Vigil",
    cost: 4,
    color: "黑",
    rarity: "聖典",
    category: "鵬洛客",
    choices: [
      { sequence: 1, label: "覺醒審判", effect: "damage:3,piercing:2,draw:1" }
    ]
  }
];
