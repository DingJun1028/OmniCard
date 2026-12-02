import type { ChoiceGateId } from "../types/gate-id.js";
import { ValidationError } from "../errors/validation-error.js";
import { validateChoiceGateId } from "../validation/validate-choice-gate-id.js";

export class ChoiceGateStack {
  private readonly items: ChoiceGateId[] = [];

  get size(): number {
    return this.items.length;
  }

  pushChoiceGate(gateId: ChoiceGateId): void {
    const errors = validateChoiceGateId(gateId);
    if (errors.length > 0) {
      const first = errors[0];
      if (first !== undefined) {
        throw first;
      }
    }
    this.items.push(gateId);
  }

  peekChoiceGate(): ChoiceGateId | undefined {
    return this.items.at(-1);
  }

  popChoiceGate(): ChoiceGateId {
    const top = this.items.pop();
    if (top === undefined) {
      throw new ValidationError({
        code: "EMPTY_CHOICE_GATE_STACK",
        title: "Empty choice gate stack",
        message: "Cannot pop from an empty choice gate stack."
      });
    }
    return top;
  }

  toArray(): readonly ChoiceGateId[] {
    return [...this.items];
  }
}

export function pushChoiceGate(stack: ChoiceGateId[], gateId: ChoiceGateId): ChoiceGateId[] {
  const errors = validateChoiceGateId(gateId);
  if (errors.length > 0) {
    const first = errors[0];
    if (first !== undefined) {
      throw first;
    }
  }
  stack.push(gateId);
  return stack;
}

export function peekChoiceGate(stack: readonly ChoiceGateId[]): ChoiceGateId | undefined {
  return stack.at(-1);
}

export function popChoiceGate(stack: ChoiceGateId[]): ChoiceGateId {
  const top = stack.pop();
  if (top === undefined) {
    throw new ValidationError({
      code: "EMPTY_CHOICE_GATE_STACK",
      title: "Empty choice gate stack",
      message: "Cannot pop from an empty choice gate stack."
    });
  }
  return top;
}
