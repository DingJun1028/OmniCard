import type { ChoiceGate } from "../types/gate.js";

export type ChoiceGateStack = ChoiceGate[];

export function pushChoiceGate(stack: ChoiceGateStack, gate: ChoiceGate): ChoiceGateStack {
  stack.push(gate);
  return stack;
}

export function peekChoiceGate(stack: readonly ChoiceGate[]): ChoiceGate | undefined {
  return stack.at(-1);
}

export function popChoiceGate(stack: ChoiceGateStack): ChoiceGate | undefined {
  return stack.pop();
}
