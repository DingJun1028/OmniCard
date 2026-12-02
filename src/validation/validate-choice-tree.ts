import type { ChoiceGateId } from "../types/gate-id.js";
import type { ChoiceGate } from "../types/gate.js";
import { ValidationError } from "../errors/validation-error.js";
import { validateChoiceGateId } from "./validate-choice-gate-id.js";
import { detectChoiceCycle } from "./detect-choice-cycle.js";

export function validateChoiceTree(gates: readonly ChoiceGate[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const index = new Map<ChoiceGateId, ChoiceGate>();

  for (const gate of gates) {
    const idErrors = validateChoiceGateId(gate.gateId);
    errors.push(...idErrors);
    if (index.has(gate.gateId)) {
      errors.push(
        new ValidationError({
          code: "DUPLICATE_GATE_ID",
          title: "Duplicate gate id",
          message: `Gate id "${gate.gateId}" appears more than once.`,
          details: { gateId: gate.gateId }
        })
      );
    } else {
      index.set(gate.gateId, gate);
    }
    if (gate.parentGateId !== undefined) {
      const parentErrors = validateChoiceGateId(gate.parentGateId);
      errors.push(...parentErrors);
    }
    for (const childId of gate.childGateIds) {
      errors.push(...validateChoiceGateId(childId));
    }
  }

  for (const gate of gates) {
    if (gate.parentGateId !== undefined && !index.has(gate.parentGateId)) {
      errors.push(
        new ValidationError({
          code: "MISSING_PARENT_GATE",
          title: "Missing parent gate",
          message: `Gate "${gate.gateId}" references missing parent "${gate.parentGateId}".`,
          details: { gateId: gate.gateId, parentGateId: gate.parentGateId }
        })
      );
    }
    for (const childId of gate.childGateIds) {
      if (!index.has(childId)) {
        errors.push(
          new ValidationError({
            code: "MISSING_CHILD_GATE",
            title: "Missing child gate",
            message: `Gate "${gate.gateId}" references missing child "${childId}".`,
            details: { gateId: gate.gateId, childGateId: childId }
          })
        );
      } else {
        const child = index.get(childId);
        if (child !== undefined && child.parentGateId !== gate.gateId) {
          errors.push(
            new ValidationError({
              code: "UNRECIPROCATED_PARENT_CHILD",
              title: "Unreciprocated parent/child link",
              message: `Gate "${gate.gateId}" lists "${childId}" as child, but "${childId}" does not list it as parent.`,
              details: { gateId: gate.gateId, childGateId: childId }
            })
          );
        }
      }
    }
  }

  const cycle = detectChoiceCycle(gates);
  if (cycle !== null) {
    errors.push(
      new ValidationError({
        code: "CHOICE_CYCLE_DETECTED",
        title: "Choice cycle detected",
        message: `Cycle detected: ${cycle.join(" -> ")}.`,
        details: { cycle }
      })
    );
  }

  return errors;
}
