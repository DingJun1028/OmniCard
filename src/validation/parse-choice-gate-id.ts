import { ValidationError, ValidationErrorCode } from "../errors/validation-error.js";
import { GATE_ID_PATTERN } from "../normalize/gate-id-pattern.js";
import type { ChoiceGateId, ParsedGateId } from "../types/gate.js";

export function parseChoiceGateId(id: ChoiceGateId): ParsedGateId {
  const match = GATE_ID_PATTERN.exec(id);
  const category = match?.[1];
  const sourceId = match?.[2];
  const turnRaw = match?.[3];
  const sequenceRaw = match?.[4];
  if (category === undefined || sourceId === undefined || turnRaw === undefined || sequenceRaw === undefined) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdInvalid,
      title: "Invalid Gate ID",
      message: "Gate ID must have the form GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>",
      details: { raw: id }
    });
  }
  return {
    raw: id,
    category,
    source: { id: sourceId },
    turn: Number.parseInt(turnRaw, 10),
    sequence: Number.parseInt(sequenceRaw, 10)
  };
}
