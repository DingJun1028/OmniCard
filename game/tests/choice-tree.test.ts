import { describe, expect, it } from "vitest";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { findCardDef, OMNI_CARDS } from "../src/cards.js";
import { detectChoiceCycle, parseChoiceGateId, validateChoiceTree, ValidationError } from "../../src/index.js";
import type { OmniCardDef } from "../src/types.js";

describe("buildCardChoiceTree", () => {
  it("builds a valid parent/child tree for every shipped card", () => {
    for (const def of OMNI_CARDS) {
      const tree = buildCardChoiceTree(def, 1);
      const gates = tree.map((node) => node.gate);
      expect(validateChoiceTree(gates)).toEqual([]);
      expect(detectChoiceCycle(gates)).toBeNull();
      const root = gates.find((gate) => gate.parentGateId === undefined);
      expect(root).toBeDefined();
      for (const gate of gates) {
        if (gate.parentGateId !== undefined) {
          const parent = gates.find((candidate) => candidate.gateId === gate.parentGateId);
          expect(parent?.childGateIds).toContain(gate.gateId);
        }
      }
    }
  });

  it("uses card-scoped gate ids", () => {
    const def = findCardDef("omni-001");
    expect(def).toBeDefined();
    if (def === undefined) return;
    const tree = buildCardChoiceTree(def, 3);
    for (const node of tree) {
      const parsed = parseChoiceGateId(node.gate.gateId);
      expect(parsed.category).toBe("CARD_PLAY");
      expect(parsed.source.id).toBe("OMNI-001");
      expect(parsed.turn).toBe(3);
    }
  });

  it("rejects unknown parent sequences", () => {
    const def: OmniCardDef = {
      cardId: "OMNI-999",
      name: "Broken",
      cost: 1,
      choices: [{ sequence: 1, parentSequence: 9, label: "x", effect: "x" }]
    };
    expect(() => buildCardChoiceTree(def, 1)).toThrow(ValidationError);
  });

  it("rejects cyclic choice definitions", () => {
    const def: OmniCardDef = {
      cardId: "OMNI-998",
      name: "Cyclic",
      cost: 1,
      choices: [
        { sequence: 1, parentSequence: 2, label: "a", effect: "a" },
        { sequence: 2, parentSequence: 1, label: "b", effect: "b" }
      ]
    };
    expect(() => buildCardChoiceTree(def, 1)).toThrow(ValidationError);
  });
});
