import type { ChoiceGateId } from "../types/gate-id.js";
import { ValidationError } from "../errors/validation-error.js";
import { GATE_ID_PATTERN } from "../parse/gate-id-pattern.js";

export function normalizeGateId(raw: string): ChoiceGateId {
  if (typeof raw !== "string") {
    throw new ValidationError({
      code: "INVALID_GATE_ID_TYPE",
      title: "Invalid gate id type",
      message: "Gate id must be a string.",
      details: { received: typeof raw }
    });
  }
  const trimmed = raw.trim();
  if (!GATE_ID_PATTERN.test(trimmed)) {
    throw new ValidationError({
      code: "INVALID_GATE_ID",
      title: "Invalid gate id",
      message: `Gate id "${raw}" does not match GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>.`,
      details: { input: raw }
    });
  }
  return trimmed as ChoiceGateId;
}
