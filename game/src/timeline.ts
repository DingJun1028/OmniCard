import { validateChoiceTree, type ChoiceGate } from "../../src/index.js";
import { timelineGateId } from "./gates.js";
import { PHASES, type GamePhase } from "./types.js";

export function buildTurnTimeline(turn: number): ChoiceGate[] {
  if (!Number.isSafeInteger(turn) || turn < 1) {
    throw new RangeError(`turn must be a positive integer, received: ${String(turn)}`);
  }
  const gates: ChoiceGate[] = [];
  PHASES.forEach((phase, index) => {
    void phase;
    const gate: ChoiceGate = {
      gateId: timelineGateId(turn, index + 1),
      childGateIds: []
    };
    const parent = gates[index - 1];
    if (index > 0 && parent !== undefined) {
      gate.parentGateId = parent.gateId;
      parent.childGateIds.push(gate.gateId);
    }
    gates.push(gate);
  });
  return gates;
}

export function phaseAt(gates: readonly ChoiceGate[], phase: GamePhase): ChoiceGate | undefined {
  const index = PHASES.indexOf(phase);
  return gates[index];
}

export function validateTimeline(gates: readonly ChoiceGate[]): void {
  const errors = validateChoiceTree(gates);
  const first = errors[0];
  if (first !== undefined) {
    throw first;
  }
}
