import type { ChoiceGateId } from "./gate-id.js";

export interface ParsedSource {
  id: string;
}

export interface ParsedGateId {
  raw: ChoiceGateId;
  category: string;
  source: ParsedSource;
  turn: number;
  sequence: number;
}
