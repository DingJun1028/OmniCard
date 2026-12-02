import type { ChoiceGateId } from "../types/gate-id.js";
import { validateChoiceGateId } from "./validate-choice-gate-id.js";

export function assertChoiceGateId(gateId: unknown): asserts gateId is ChoiceGateId {
  const errors = validateChoiceGateId(gateId);
  if (errors.length > 0) {
    const first = errors[0];
    if (first !== undefined) {
      throw first;
    }
  }
}
