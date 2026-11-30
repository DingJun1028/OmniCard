import {
  detectChoiceCycle,
  parseChoiceGateId,
  validateChoiceTree,
  ValidationError,
  ValidationErrorCode,
  type ChoiceGate,
  type ChoiceGateId
} from "../../src/index.js";
import { cardGateId } from "./gates.js";
import type { CardChoiceNode, OmniCardDef } from "./types.js";

export function buildCardChoiceTree(def: OmniCardDef, turn: number): CardChoiceNode[] {
  const gates: ChoiceGate[] = def.choices.map((choice) => ({
    gateId: cardGateId(def.cardId, turn, choice.sequence),
    childGateIds: []
  }));

  const bySequence = new Map<number, ChoiceGate>();
  for (const gate of gates) {
    bySequence.set(parseChoiceGateId(gate.gateId).sequence, gate);
  }

  for (const choice of def.choices) {
    const gate = bySequence.get(choice.sequence);
    if (gate === undefined) {
      continue;
    }
    if (choice.parentSequence !== undefined) {
      const parent = bySequence.get(choice.parentSequence);
      if (parent === undefined) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeUnknownParent,
          title: "Unknown Choice Parent",
          message: `Card ${def.cardId} choice ${choice.sequence} references unknown parent choice ${choice.parentSequence}`,
          details: { cardId: def.cardId, turn, sequence: choice.sequence, parentSequence: choice.parentSequence }
        });
      }
      gate.parentGateId = parent.gateId;
      parent.childGateIds.push(gate.gateId);
    }
  }

  const errors = validateChoiceTree(gates);
  const first = errors[0];
  if (first !== undefined) {
    throw first;
  }
  const cycle = detectChoiceCycle(gates);
  if (cycle !== null) {
    throw new ValidationError({
      code: ValidationErrorCode.ChoiceTreeCycle,
      title: "Card Choice Cycle Detected",
      message: `Card ${def.cardId} choice tree contains a cycle: ${cycle.join(" -> ")}`,
      details: { cardId: def.cardId, turn, cycle }
    });
  }

  return def.choices.map((choice) => {
    const gate = bySequence.get(choice.sequence);
    if (gate === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Missing Choice Gate",
        message: `Card ${def.cardId} choice ${choice.sequence} has no gate`,
        details: { cardId: def.cardId, turn, sequence: choice.sequence }
      });
    }
    return { gate, label: choice.label, effect: choice.effect };
  });
}

export function choiceGateIdOf(node: CardChoiceNode): ChoiceGateId {
  return node.gate.gateId;
}
