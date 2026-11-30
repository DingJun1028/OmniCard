import { ValidationError, ValidationErrorCode } from "../errors/validation-error.js";
import type { ChoiceGate, ChoiceGateId } from "../types/gate.js";
import { validateChoiceGateId } from "./validate-choice-gate-id.js";

export function detectChoiceCycle(gates: readonly ChoiceGate[]): ChoiceGateId[] | null {
  const byId = new Map<ChoiceGateId, ChoiceGate>();
  for (const gate of gates) {
    byId.set(gate.gateId, gate);
  }

  const state = new Map<ChoiceGateId, "visiting" | "done">();
  const path: ChoiceGateId[] = [];

  const visit = (id: ChoiceGateId): ChoiceGateId[] | null => {
    const current = state.get(id);
    if (current === "done") {
      return null;
    }
    if (current === "visiting") {
      const start = path.indexOf(id);
      return start >= 0 ? [...path.slice(start), id] : [id];
    }
    state.set(id, "visiting");
    path.push(id);
    const gate = byId.get(id);
    if (gate !== undefined) {
      for (const childId of gate.childGateIds) {
        if (!byId.has(childId)) {
          continue;
        }
        const cycle = visit(childId);
        if (cycle !== null) {
          return cycle;
        }
      }
    }
    path.pop();
    state.set(id, "done");
    return null;
  };

  for (const gate of gates) {
    const cycle = visit(gate.gateId);
    if (cycle !== null) {
      return cycle;
    }
  }
  return null;
}

export function validateChoiceTree(gates: readonly ChoiceGate[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const byId = new Map<ChoiceGateId, ChoiceGate>();

  for (const gate of gates) {
    errors.push(...validateChoiceGateId(gate.gateId));
    if (gate.parentGateId !== undefined) {
      errors.push(...validateChoiceGateId(gate.parentGateId));
    }
    for (const childId of gate.childGateIds) {
      errors.push(...validateChoiceGateId(childId));
    }
    if (byId.has(gate.gateId)) {
      errors.push(
        new ValidationError({
          code: ValidationErrorCode.ChoiceTreeDuplicateGate,
          title: "Duplicate Gate",
          message: `Gate ID appears more than once: ${gate.gateId}`,
          details: { gateId: gate.gateId }
        })
      );
    } else {
      byId.set(gate.gateId, gate);
    }
  }

  for (const gate of gates) {
    const parentId = gate.parentGateId;
    if (parentId !== undefined) {
      const parent = byId.get(parentId);
      if (parent === undefined) {
        errors.push(
          new ValidationError({
            code: ValidationErrorCode.ChoiceTreeUnknownParent,
            title: "Unknown Parent Gate",
            message: `Gate ${gate.gateId} references unknown parent ${parentId}`,
            details: { gateId: gate.gateId, parentGateId: parentId }
          })
        );
      } else if (!parent.childGateIds.includes(gate.gateId)) {
        errors.push(
          new ValidationError({
            code: ValidationErrorCode.ChoiceTreeInconsistentLink,
            title: "Inconsistent Parent Link",
            message: `Gate ${gate.gateId} declares parent ${parentId}, but ${parentId} does not list it as a child`,
            details: { gateId: gate.gateId, parentGateId: parentId }
          })
        );
      }
    }
    for (const childId of gate.childGateIds) {
      const child = byId.get(childId);
      if (child === undefined) {
        errors.push(
          new ValidationError({
            code: ValidationErrorCode.ChoiceTreeUnknownChild,
            title: "Unknown Child Gate",
            message: `Gate ${gate.gateId} references unknown child ${childId}`,
            details: { gateId: gate.gateId, childGateId: childId }
          })
        );
      } else if (child.parentGateId !== gate.gateId) {
        errors.push(
          new ValidationError({
            code: ValidationErrorCode.ChoiceTreeInconsistentLink,
            title: "Inconsistent Child Link",
            message: `Gate ${gate.gateId} lists child ${childId}, but ${childId} does not declare it as parent`,
            details: { gateId: gate.gateId, childGateId: childId }
          })
        );
      }
    }
  }

  const cycle = detectChoiceCycle(gates);
  if (cycle !== null) {
    errors.push(
      new ValidationError({
        code: ValidationErrorCode.ChoiceTreeCycle,
        title: "Choice Tree Cycle Detected",
        message: `Cycle detected: ${cycle.join(" -> ")}`,
        details: { cycle }
      })
    );
  }

  return errors;
}
