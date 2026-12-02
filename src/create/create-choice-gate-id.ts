import type { ChoiceGateId } from "../types/gate-id.js";
import { ValidationError } from "../errors/validation-error.js";
import { normalizeGatePart } from "../normalize/normalize-gate-part.js";
import { normalizeSourceId } from "../normalize/normalize-source-id.js";
import { padSequence } from "../parse/gate-id-pattern.js";

export interface CreateChoiceGateIdOptions {
  category: string;
  sourceId: string;
  turn: number;
  sequence: number;
}

function assertNonNegativeInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new ValidationError({
      code: "INVALID_GATE_ID_NUMBER",
      title: "Invalid gate id number",
      message: `${field} must be a non-negative integer.`,
      details: { field, received: value }
    });
  }
}

export function createChoiceGateId(options: CreateChoiceGateIdOptions): ChoiceGateId {
  assertNonNegativeInteger(options.turn, "turn");
  assertNonNegativeInteger(options.sequence, "sequence");
  const category = normalizeGatePart(options.category);
  const source = normalizeSourceId(options.sourceId);
  return `GATE::${category}::${source}::${options.turn}::${padSequence(options.sequence)}` as ChoiceGateId;
}
