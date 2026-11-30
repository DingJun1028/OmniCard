import type { OmniCardDef } from "./types.js";

export const OMNI_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "OMNI-001",
    name: "萬能之始",
    cost: 1,
    choices: [
      { sequence: 1, label: "抽一張牌", effect: "draw:1" },
      { sequence: 2, parentSequence: 1, label: "再抽一張", effect: "draw:1" },
      { sequence: 3, parentSequence: 1, label: "獲得 1 法力", effect: "mana:1" }
    ]
  },
  {
    cardId: "OMNI-002",
    name: "萬能之刃",
    cost: 2,
    choices: [
      { sequence: 1, label: "造成 2 點傷害", effect: "damage:2" },
      { sequence: 2, parentSequence: 1, label: "造成 4 點傷害", effect: "damage:4" }
    ]
  },
  {
    cardId: "OMNI-003",
    name: "萬能之盾",
    cost: 3,
    choices: [
      { sequence: 1, label: "獲得 3 點護甲", effect: "armor:3" }
    ]
  }
];

export function findCardDef(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return OMNI_CARDS.find((card) => card.cardId === normalized);
}
