import { ValidationError, ValidationErrorCode } from "../../src/index.js";

import { OMNI_CARDS } from "./cards.js";
import { DC01_CARDS } from "./design-cards.js";
import { JUNAI_CARDS } from "./junai-cards.js";
import { DC03_CARDS } from "./omnicanon-cards.js";
import { BASIC_CARDS } from "./basic-cards.js";
import { DC04_CARDS } from "./dc04-cards.js";
import { HERO_GOD_CARDS } from "./hero-god-cards.js";
import { DC06_CARDS } from "./dc06-cards.js";
import { DC07_CARDS } from "./dc07-cards.js";
import { DC08_CARDS } from "./dc08-cards.js";
import { DC09_CARDS } from "./dc09-cards.js";
import { DC10_CARDS } from "./dc10-cards.js";
import { DC11_CARDS } from "./dc11-cards.js";
import { DC12_CARDS } from "./dc12-cards.js";
import { DC13_CARDS } from "./dc13-cards.js";
import { DC21_CARDS } from "./dc21-cards.js";
import { DEFAULT_GAME_CONFIG } from "./config.js";
import type { OmniCardDef } from "./types.js";

export const ALL_CARDS: readonly OmniCardDef[] = [...OMNI_CARDS, ...DC01_CARDS, ...JUNAI_CARDS, ...DC03_CARDS, ...BASIC_CARDS, ...DC04_CARDS, ...HERO_GOD_CARDS, ...DC06_CARDS, ...DC07_CARDS, ...DC08_CARDS, ...DC09_CARDS, ...DC10_CARDS, ...DC11_CARDS, ...DC12_CARDS, ...DC13_CARDS, ...DC21_CARDS];

export function findCardDefAny(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return ALL_CARDS.find((card) => card.cardId === normalized);
}

const RARITY_WEIGHT: Record<string, number> = DEFAULT_GAME_CONFIG.rarityWeight;

function cardWeight(cardId: string): number {
  const def = findCardDefAny(cardId);
  return RARITY_WEIGHT[def?.rarity ?? "普通"] ?? 4;
}

export interface DeckOptions {
  size?: number;
  seed?: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck(options?: DeckOptions): string[] {
  const size = options?.size ?? 12;
  if (!Number.isSafeInteger(size) || size < 1 || size > 99) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdCreateInvalid,
      title: "Invalid Deck Size",
      message: `deck size must be an integer between 1 and 99, received: ${String(size)}`,
      details: { size }
    });
  }
  const seed = options?.seed ?? 1;
  const rng = mulberry32(seed);
  const weighted: string[] = [];
  for (const card of ALL_CARDS) {
    for (let w = 0; w < cardWeight(card.cardId); w += 1) {
      weighted.push(card.cardId);
    }
  }
  const deck: string[] = [];
  for (let i = 0; i < size; i += 1) {
    const index = Math.floor(rng() * weighted.length) % weighted.length;
    deck.push(weighted[index] as string);
  }
  return deck;
}

export function shuffle<T>(items: readonly T[], seed?: number): T[] {
  const arr = [...items];
  const rng = mulberry32(seed ?? 7);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = arr[i] as T;
    const b = arr[j] as T;
    arr[i] = b;
    arr[j] = a;
  }
  return arr;
}
