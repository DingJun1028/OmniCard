import type { ChoiceGate, ChoiceGateId } from "../../src/index.js";

export const CARD_COLORS = ["赤", "橙", "黃", "綠", "青", "碧", "藍", "靛", "紫", "黑"] as const;

export type CardColor = (typeof CARD_COLORS)[number];

export type CardRarity = "普通" | "稀有" | "貴重" | "聖骸" | "聖典";

export type CardCategory =
  | "資源" | "單位" | "法術" | "神器" | "結界" | "鵬洛客"
  | "事件" | "問題狀況" | "問題解決";

export interface OmniCardDef {
  cardId: string;
  name: string;
  cost: number;
  color?: CardColor;
  rarity?: CardRarity;
  category?: CardCategory;
  choices: CardChoiceDef[];
}

export interface CardChoiceDef {
  sequence: number;
  parentSequence?: number;
  label: string;
  effect: string;
}

export interface CardChoiceNode {
  gate: ChoiceGate;
  label: string;
  effect: string;
}

export const PHASES = ["DRAW", "MAIN", "BATTLE", "END"] as const;
export const PHASES_WITH_ENEMY = ["DRAW", "MAIN", "ENEMY", "BATTLE", "END"] as const;

export type GamePhase = (typeof PHASES)[number] | "ENEMY";

export type GameStatus = "in_progress" | "won" | "lost";

export interface GachaHistoryEntry {
  turn: number;
  pulled: string[];
  newCount: number;
  spent: number;
}

export interface OmniCardSnapshot {
  turn: number;
  level: number;
  heroLevel: number;
  heroExp: number;
  talents: Record<string, number>;
  relics: Record<string, string>;
  relicLevels: Record<string, number>;
  heroClass: string | null;
  faction: string | null;
  factionWins: number;
  phase: GamePhase | undefined;
  mana: number;
  activePath: ChoiceGateId[];
  playedGateIds: ChoiceGateId[];
  status: GameStatus;
  hp: number;
  enemyHp: number;
  armor: number;
  enemyArmor: number;
  hand: string[];
  deckCount: number;
  discardCount: number;
  log: string[];
  damageDealt: number;
  damageTaken: number;
  enemyEmbargoed: number;
  imbalance: number;
  entropy: number;
  collection: string[];
  shards: number;
  currency: number;
  shop: string[];
  completedQuests: string[];
  proficiencies: Record<string, { uses: number; level: number }>;
  expedition: { id: string; cardId: string; turnsLeft: number } | null;
  enemyIntent: number;
  badges: string[];
  bankedMana: number;
  questsAvailable: number;
  fieldColor: CardColor;
  gachaHistory: GachaHistoryEntry[];
}