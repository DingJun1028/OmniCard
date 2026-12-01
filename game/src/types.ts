import type { ChoiceGate, ChoiceGateId } from "../../src/index.js";

export interface OmniCardDef {
  cardId: string;
  name: string;
  cost: number;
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

export type GamePhase = (typeof PHASES)[number];

export type GameStatus = "in_progress" | "won" | "lost";

export interface OmniCardSnapshot {
  turn: number;
  phase: GamePhase | undefined;
  mana: number;
  activePath: ChoiceGateId[];
  playedGateIds: ChoiceGateId[];
  status: GameStatus;
  hp: number;
  enemyHp: number;
  armor: number;
  hand: string[];
  deckCount: number;
  discardCount: number;
  log: string[];
  damageDealt: number;
  damageTaken: number;
  enemyEmbargoed: number;
}
