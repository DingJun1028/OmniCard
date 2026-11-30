import { ValidationError, ValidationErrorCode } from "../errors/validation-error.js";
import { brandChoiceGateId, type ChoiceGateId } from "../types/gate.js";
import {
  GATE_ID_PREFIX,
  MAX_SEQUENCE,
  MAX_TURN,
  SEQUENCE_WIDTH
} from "../normalize/gate-id-pattern.js";
import { normalizeGatePart, normalizeSourceId } from "../normalize/normalize.js";
import { validateChoiceGateId } from "../validation/validate-choice-gate-id.js";

export interface CreateChoiceGateIdOptions {
  category: string;
  sourceId: string;
  turn: number;
  sequence: number;
}

export function createChoiceGateId(options: CreateChoiceGateIdOptions): ChoiceGateId {
  const { category, sourceId, turn, sequence } = options;

  if (!Number.isSafeInteger(turn) || turn < 0 || turn > MAX_TURN) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdCreateInvalid,
      title: "Invalid Turn",
      message: `turn must be a non-negative safe integer, received: ${String(turn)}`,
      details: { turn }
    });
  }
  if (!Number.isSafeInteger(sequence) || sequence < 0 || sequence > MAX_SEQUENCE) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdCreateInvalid,
      title: "Invalid Sequence",
      message: `sequence must be an integer between 0 and ${MAX_SEQUENCE}, received: ${String(sequence)}`,
      details: { sequence, max: MAX_SEQUENCE }
    });
  }

  const normalizedCategory = normalizeGatePart(category);
  const normalizedSource = normalizeSourceId(sourceId);
  const candidate =
    `${GATE_ID_PREFIX}::${normalizedCategory}::${normalizedSource}::${turn}` +
    `::${String(sequence).padStart(SEQUENCE_WIDTH, "0")}`;

  const errors = validateChoiceGateId(candidate);
  const first = errors[0];
  if (first !== undefined) {
    throw first;
  }
  return brandChoiceGateId(candidate);
}
