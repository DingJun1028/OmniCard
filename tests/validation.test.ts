import { describe, expect, it } from "vitest";
import { brandChoiceGateId, type ChoiceGate } from "../src/types/gate.js";
import { ValidationError, ValidationErrorCode } from "../src/errors/validation-error.js";
import {
  assertChoiceGateId,
  isChoiceGateId,
  validateChoiceGateId
} from "../src/validation/validate-choice-gate-id.js";
import { parseChoiceGateId } from "../src/validation/parse-choice-gate-id.js";
import {
  detectChoiceCycle,
  validateChoiceTree
} from "../src/validation/choice-tree.js";
import {
  peekChoiceGate,
  popChoiceGate,
  pushChoiceGate,
  type ChoiceGateStack
} from "../src/create/choice-gate-stack.js";

const VALID = "GATE::EMBARGO::DC01-001::12::001";

describe("validateChoiceGateId", () => {
  it("accepts the spec examples", () => {
    expect(validateChoiceGateId(VALID)).toEqual([]);
    expect(validateChoiceGateId("GATE::TIMELINE::OMEGA::5::002")).toEqual([]);
    expect(validateChoiceGateId("GATE::ARTIFACT_REPLACE::DC01-022::7::003")).toEqual([]);
    expect(validateChoiceGateId("GATE::EMBARGO::DC01-001::0::000")).toEqual([]);
  });

  it("rejects non-strings", () => {
    const errors = validateChoiceGateId(42);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.code).toBe(ValidationErrorCode.GateIdInvalid);
    expect(validateChoiceGateId(null)).toHaveLength(1);
    expect(validateChoiceGateId(undefined)).toHaveLength(1);
  });

  it("rejects wrong part counts", () => {
    const errors = validateChoiceGateId("GATE::EMBARGO::DC01-001::12");
    expect(errors[0]?.code).toBe(ValidationErrorCode.GateIdInvalid);
  });

  it("reports part-level diagnostics", () => {
    expect(validateChoiceGateId("GATE::1BAD::DC01-001::12::001")[0]?.code).toBe(
      ValidationErrorCode.GateIdCategoryInvalid
    );
    expect(validateChoiceGateId("GATE::EMBARGO::dc01-001::12::001")[0]?.code).toBe(
      ValidationErrorCode.GateIdSourceInvalid
    );
    expect(validateChoiceGateId("GATE::EMBARGO::DC01-001::012::001")[0]?.code).toBe(
      ValidationErrorCode.GateIdTurnInvalid
    );
    expect(validateChoiceGateId("GATE::EMBARGO::DC01-001::12::12")[0]?.code).toBe(
      ValidationErrorCode.GateIdSequenceInvalid
    );
    expect(validateChoiceGateId("GATE::EMBARGO::DC01-001::12::1234")[0]?.code).toBe(
      ValidationErrorCode.GateIdSequenceInvalid
    );
  });
});

describe("isChoiceGateId / assertChoiceGateId", () => {
  it("narrows valid ids", () => {
    expect(isChoiceGateId(VALID)).toBe(true);
    expect(isChoiceGateId("nope")).toBe(false);
    const id = assertValid(VALID);
    expect(typeof id).toBe("string");
  });

  it("throws the first ValidationError for invalid ids", () => {
    expect(() => assertChoiceGateId("nope")).toThrow(ValidationError);
    try {
      assertChoiceGateId("GATE::EMBARGO::DC01-001::12::12");
    } catch (error) {
      expect((error as ValidationError).code).toBe(ValidationErrorCode.GateIdSequenceInvalid);
    }
  });
});

function assertValid(value: string) {
  assertChoiceGateId(value);
  return value;
}

describe("parseChoiceGateId", () => {
  it("parses all parts of a gate id", () => {
    const parsed = parseChoiceGateId(brandChoiceGateId(VALID));
    expect(parsed).toEqual({
      raw: VALID,
      category: "EMBARGO",
      source: { id: "DC01-001" },
      turn: 12,
      sequence: 1
    });
  });

  it("throws on invalid ids", () => {
    expect(() => parseChoiceGateId(brandChoiceGateId("nope"))).toThrow(ValidationError);
  });
});

describe("validateChoiceTree / detectChoiceCycle", () => {
  const root = brandChoiceGateId("GATE::EMBARGO::DC01-001::1::001");
  const childA = brandChoiceGateId("GATE::EMBARGO::DC01-001::2::001");
  const childB = brandChoiceGateId("GATE::EMBARGO::DC01-001::2::002");

  const validTree: ChoiceGate[] = [
    { gateId: root, childGateIds: [childA, childB] },
    { gateId: childA, parentGateId: root, childGateIds: [] },
    { gateId: childB, parentGateId: root, childGateIds: [] }
  ];

  it("accepts a consistent tree", () => {
    expect(validateChoiceTree(validTree)).toEqual([]);
    expect(detectChoiceCycle(validTree)).toBeNull();
  });

  it("detects duplicate gates", () => {
    const errors = validateChoiceTree([...validTree, validTree[0]!]);
    expect(errors.some((e) => e.code === ValidationErrorCode.ChoiceTreeDuplicateGate)).toBe(true);
  });

  it("detects unknown parent and child references", () => {
    const ghost = brandChoiceGateId("GATE::EMBARGO::DC01-001::9::999");
    const errors = validateChoiceTree([
      { gateId: root, parentGateId: ghost, childGateIds: [ghost] }
    ]);
    expect(errors.some((e) => e.code === ValidationErrorCode.ChoiceTreeUnknownParent)).toBe(true);
    expect(errors.some((e) => e.code === ValidationErrorCode.ChoiceTreeUnknownChild)).toBe(true);
  });

  it("detects inconsistent parent/child links", () => {
    const other = brandChoiceGateId("GATE::TIMELINE::OMEGA::1::001");
    const errors = validateChoiceTree([
      { gateId: root, childGateIds: [childA] },
      { gateId: childA, parentGateId: other, childGateIds: [] },
      { gateId: other, childGateIds: [] }
    ]);
    expect(errors.some((e) => e.code === ValidationErrorCode.ChoiceTreeInconsistentLink)).toBe(true);
  });

  it("detects cycles", () => {
    const cyclic: ChoiceGate[] = [
      { gateId: root, childGateIds: [childA] },
      { gateId: childA, parentGateId: root, childGateIds: [root] }
    ];
    expect(detectChoiceCycle(cyclic)).toEqual([root, childA, root]);
    const errors = validateChoiceTree(cyclic);
    expect(errors.some((e) => e.code === ValidationErrorCode.ChoiceTreeCycle)).toBe(true);
  });

  it("flags invalid gate ids inside a tree", () => {
    const errors = validateChoiceTree([
      { gateId: brandChoiceGateId("nope"), childGateIds: [] }
    ]);
    expect(errors.some((e) => e.code === ValidationErrorCode.GateIdInvalid)).toBe(true);
  });
});

describe("choice gate stack", () => {
  it("pushes, peeks and pops in LIFO order", () => {
    const stack: ChoiceGateStack = [];
    const a = brandChoiceGateId("GATE::EMBARGO::DC01-001::1::001");
    const b = brandChoiceGateId("GATE::EMBARGO::DC01-001::2::001");
    expect(peekChoiceGate(stack)).toBeUndefined();
    expect(popChoiceGate(stack)).toBeUndefined();
    pushChoiceGate(stack, { gateId: a, childGateIds: [b] });
    pushChoiceGate(stack, { gateId: b, parentGateId: a, childGateIds: [] });
    expect(peekChoiceGate(stack)?.gateId).toBe(b);
    expect(popChoiceGate(stack)?.gateId).toBe(b);
    expect(peekChoiceGate(stack)?.gateId).toBe(a);
    expect(popChoiceGate(stack)?.gateId).toBe(a);
    expect(peekChoiceGate(stack)).toBeUndefined();
  });
});
