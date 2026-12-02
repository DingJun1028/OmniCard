import type { ChoiceGateId } from "../types/gate-id.js";
import type { ParsedGateId } from "../types/parsed.js";
import { ValidationError } from "../errors/validation-error.js";
import { GATE_ID_PATTERN } from "./gate-id-pattern.js";

export function parseChoiceGateId(gateId: ChoiceGateId): ParsedGateId {
  const match = GATE_ID_PATTERN.exec(gateId);
  if (match === null) {
    throw new ValidationError({
      code: "INVALID_GATE_ID",
      title: "Invalid gate id",
      message: `Gate id "${gateId}" does not match GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>.`,
      details: { input: gateId }
    });
  }
  const category = match[1];
  const sourceId = match[2];
  const turn = match[3];
  const sequence = match[4];
  if (category === undefined || sourceId === undefined || turn === undefined || sequence === undefined) {
    throw new ValidationError({
      code: "INVALID_GATE_ID",
      title: "Invalid gate id",
      message: `Gate id "${gateId}" could not be parsed.`,
      details: { input: gateId }
    });
  }
  return {
    raw: gateId,
    category,
    source: { id: sourceId },
    turn: Number.parseInt(turn, 10),
    sequence: Number.parseInt(sequence, 10)
  };
}
