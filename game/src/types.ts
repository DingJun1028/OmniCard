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

export interface OmniCardSnapshot {
  turn: number;
  phase: GamePhase | undefined;
  mana: number;
  activePath: ChoiceGateId[];
  playedGateIds: ChoiceGateId[];
}
