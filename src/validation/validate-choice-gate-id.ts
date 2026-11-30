import { ValidationError, ValidationErrorCode } from "../errors/validation-error.js";
import type { ChoiceGateId } from "../types/gate.js";
import {
  GATE_CATEGORY_PATTERN,
  GATE_ID_PARTS,
  GATE_ID_PATTERN,
  GATE_ID_PREFIX,
  GATE_SEQUENCE_PATTERN,
  GATE_SOURCE_PATTERN,
  GATE_TURN_PATTERN
} from "../normalize/gate-id-pattern.js";

export function validateChoiceGateId(id: unknown): ValidationError[] {
  const errors: ValidationError[] = [];
  if (typeof id !== "string") {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Invalid Gate ID",
        message: "Gate ID must be a string",
        details: { received: id === null ? "null" : typeof id }
      })
    );
    return errors;
  }

  if (GATE_ID_PATTERN.test(id)) {
    return errors;
  }

  const parts = id.split("::");
  if (parts.length !== GATE_ID_PARTS || parts[0] !== GATE_ID_PREFIX) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Invalid Gate ID",
        message: `Gate ID must have the form ${GATE_ID_PREFIX}::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>`,
        details: { raw: id, expectedParts: GATE_ID_PARTS, actualParts: parts.length }
      })
    );
    return errors;
  }

  const category = parts[1];
  const source = parts[2];
  const turn = parts[3];
  const sequence = parts[4];

  if (category === undefined || !GATE_CATEGORY_PATTERN.test(category)) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdCategoryInvalid,
        title: "Invalid Gate ID Category",
        message: `Category must match ${GATE_CATEGORY_PATTERN}`,
        details: { raw: id, category }
      })
    );
  }
  if (source === undefined || !GATE_SOURCE_PATTERN.test(source)) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdSourceInvalid,
        title: "Invalid Gate ID Source",
        message: `Source must match ${GATE_SOURCE_PATTERN}`,
        details: { raw: id, source }
      })
    );
  }
  if (turn === undefined || !GATE_TURN_PATTERN.test(turn)) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdTurnInvalid,
        title: "Invalid Gate ID Turn",
        message: `Turn must match ${GATE_TURN_PATTERN}`,
        details: { raw: id, turn }
      })
    );
  }
  if (sequence === undefined || !GATE_SEQUENCE_PATTERN.test(sequence)) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.GateIdSequenceInvalid,
        title: "Invalid Gate ID Sequence",
        message: `Sequence must match ${GATE_SEQUENCE_PATTERN}`,
        details: { raw: id, sequence }
      })
    );
  }
  return errors;
}

export function isChoiceGateId(id: unknown): id is ChoiceGateId {
  return validateChoiceGateId(id).length === 0;
}

export function assertChoiceGateId(id: unknown): asserts id is ChoiceGateId {
  const errors = validateChoiceGateId(id);
  const first = errors[0];
  if (first !== undefined) {
    throw first;
  }
}
