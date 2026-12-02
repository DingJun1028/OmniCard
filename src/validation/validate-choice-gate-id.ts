import type { ChoiceGateId } from "../types/gate-id.js";
import { ValidationError } from "../errors/validation-error.js";
import { GATE_ID_PATTERN } from "../parse/gate-id-pattern.js";

export function validateChoiceGateId(gateId: unknown): ValidationError[] {
  if (typeof gateId !== "string") {
    return [
      new ValidationError({
        code: "INVALID_GATE_ID_TYPE",
        title: "Invalid gate id type",
        message: "Gate id must be a string.",
        details: { received: typeof gateId }
      })
    ];
  }
  if (!gateId.startsWith("GATE::")) {
    return [
      new ValidationError({
        code: "MISSING_GATE_PREFIX",
        title: "Missing GATE prefix",
        message: `Gate id "${gateId}" must start with "GATE::".`,
        details: { input: gateId }
      })
    ];
  }
  const match = GATE_ID_PATTERN.exec(gateId);
  if (match === null) {
    return [
      new ValidationError({
        code: "INVALID_GATE_ID",
        title: "Invalid gate id",
        message: `Gate id "${gateId}" does not match GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>.`,
        details: { input: gateId }
      })
    ];
  }
  return [];
}

export function isValidChoiceGateId(gateId: unknown): gateId is ChoiceGateId {
  return validateChoiceGateId(gateId).length === 0;
}
