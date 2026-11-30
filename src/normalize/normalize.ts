import { ValidationError, ValidationErrorCode } from "../errors/validation-error.js";
import { brandChoiceGateId, type ChoiceGateId } from "../types/gate.js";
import {
  GATE_CATEGORY_PATTERN,
  GATE_ID_PARTS,
  GATE_ID_PREFIX,
  GATE_SOURCE_PATTERN,
  MAX_SEQUENCE,
  SEQUENCE_WIDTH
} from "./gate-id-pattern.js";

export function normalizeGatePart(part: string): string {
  return part
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_-]/g, "");
}

export function normalizeSourceId(sourceId: string): string {
  return sourceId
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeGateId(raw: string): ChoiceGateId {
  const trimmed = raw.trim();
  const parts = trimmed.split("::");
  if (parts.length !== GATE_ID_PARTS || parts[0]?.toUpperCase() !== GATE_ID_PREFIX) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdInvalid,
      title: "Invalid Gate ID",
      message: `Gate ID must have the form ${GATE_ID_PREFIX}::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>, received: ${raw}`,
      details: { raw, expectedParts: GATE_ID_PARTS, actualParts: parts.length }
    });
  }

  const category = normalizeGatePart(parts[1] ?? "");
  const sourceId = normalizeSourceId(parts[2] ?? "");
  const turnRaw = (parts[3] ?? "").trim();
  const sequenceRaw = (parts[4] ?? "").trim();

  if (!GATE_CATEGORY_PATTERN.test(category)) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdCategoryInvalid,
      title: "Invalid Gate ID Category",
      message: `Category must match ${GATE_CATEGORY_PATTERN}, received: ${parts[1] ?? ""}`,
      details: { raw, category: parts[1] ?? "", normalized: category }
    });
  }
  if (!GATE_SOURCE_PATTERN.test(sourceId)) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdSourceInvalid,
      title: "Invalid Gate ID Source",
      message: `Source must match ${GATE_SOURCE_PATTERN}, received: ${parts[2] ?? ""}`,
      details: { raw, source: parts[2] ?? "", normalized: sourceId }
    });
  }
  if (!/^[0-9]+$/.test(turnRaw)) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdTurnInvalid,
      title: "Invalid Gate ID Turn",
      message: `Turn must be a non-negative integer, received: ${turnRaw}`,
      details: { raw, turn: turnRaw }
    });
  }
  const turn = Number.parseInt(turnRaw, 10);
  if (!/^[0-9]{1,3}$/.test(sequenceRaw)) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdSequenceInvalid,
      title: "Invalid Gate ID Sequence",
      message: `Sequence must be 1-3 digits (0-${MAX_SEQUENCE}), received: ${sequenceRaw}`,
      details: { raw, sequence: sequenceRaw }
    });
  }
  const sequence = Number.parseInt(sequenceRaw, 10);
  if (sequence > MAX_SEQUENCE) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdSequenceInvalid,
      title: "Invalid Gate ID Sequence",
      message: `Sequence must be at most ${MAX_SEQUENCE}, received: ${sequenceRaw}`,
      details: { raw, sequence: sequenceRaw }
    });
  }

  return brandChoiceGateId(
    `${GATE_ID_PREFIX}::${category}::${sourceId}::${turn}::${String(sequence).padStart(SEQUENCE_WIDTH, "0")}`
  );
}
