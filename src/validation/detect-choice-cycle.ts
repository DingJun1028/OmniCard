import type { ChoiceGateId } from "../types/gate-id.js";
import type { ChoiceGate } from "../types/gate.js";

export type ChoiceGateIndex = ReadonlyMap<ChoiceGateId, ChoiceGate>;

export function detectChoiceCycle(gates: ChoiceGateIndex | readonly ChoiceGate[]): ChoiceGateId[] | null {
  const index = toIndex(gates);
  const visited = new Set<ChoiceGateId>();
  const inStack = new Set<ChoiceGateId>();
  const stack: ChoiceGateId[] = [];

  const visit = (gateId: ChoiceGateId): ChoiceGateId[] | null => {
    if (inStack.has(gateId)) {
      const start = stack.indexOf(gateId);
      return [...stack.slice(start), gateId];
    }
    if (visited.has(gateId)) {
      return null;
    }
    inStack.add(gateId);
    stack.push(gateId);
    const gate = index.get(gateId);
    if (gate !== undefined) {
      for (const childId of gate.childGateIds) {
        const cycle = visit(childId);
        if (cycle !== null) {
          return cycle;
        }
      }
    }
    stack.pop();
    inStack.delete(gateId);
    visited.add(gateId);
    return null;
  };

  for (const gateId of index.keys()) {
    const cycle = visit(gateId);
    if (cycle !== null) {
      return cycle;
    }
  }
  return null;
}

function toIndex(gates: ChoiceGateIndex | readonly ChoiceGate[]): ChoiceGateIndex {
  if (Array.isArray(gates)) {
    return new Map(gates.map((gate) => [gate.gateId, gate] as const));
  }
  return gates as ChoiceGateIndex;
}
