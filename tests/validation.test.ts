import { describe, expect, it } from "vitest";
import {
  assertChoiceGateId,
  createChoiceGateId,
  detectChoiceCycle,
  validateChoiceGateId,
  validateChoiceTree,
  ValidationError
} from "../src/index.js";
import type { ChoiceGate } from "../src/index.js";

const gate = (gateId: string, parentGateId?: string, childGateIds: string[] = []): ChoiceGate => ({
  gateId: gateId as never,
  ...(parentGateId !== undefined ? { parentGateId: parentGateId as never } : {}),
  childGateIds: childGateIds as never[]
});

describe("validateChoiceGateId", () => {
  it("returns no errors for valid ids", () => {
    expect(validateChoiceGateId("GATE::EMBARGO::DC01-001::12::001")).toEqual([]);
  });

  it("reports non-string values", () => {
    const errors = validateChoiceGateId(42);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.code).toBe("INVALID_GATE_ID_TYPE");
  });

  it("reports missing prefix", () => {
    const errors = validateChoiceGateId("EMBARGO::DC01-001::12::001");
    expect(errors[0]?.code).toBe("MISSING_GATE_PREFIX");
  });

  it("reports malformed ids", () => {
    const errors = validateChoiceGateId("GATE::embargo::dc::1::1");
    expect(errors[0]?.code).toBe("INVALID_GATE_ID");
  });
});

describe("assertChoiceGateId", () => {
  it("does not throw for valid ids", () => {
    expect(() => assertChoiceGateId("GATE::TIMELINE::OMEGA::5::002")).not.toThrow();
  });

  it("throws ValidationError for invalid ids", () => {
    expect(() => assertChoiceGateId("nope")).toThrow(ValidationError);
  });
});

describe("validateChoiceTree", () => {
  const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
  const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
  const c = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 3 });

  it("accepts a valid tree", () => {
    const tree = [gate(a, undefined, [b]), gate(b, a, [c]), gate(c, b, [])];
    expect(validateChoiceTree(tree)).toEqual([]);
  });

  it("reports duplicate gate ids", () => {
    const errors = validateChoiceTree([gate(a), gate(a)]);
    expect(errors.some((e) => e.code === "DUPLICATE_GATE_ID")).toBe(true);
  });

  it("reports missing parent and unreciprocated links", () => {
    const missing = validateChoiceTree([gate(a, b, [])]);
    expect(missing.some((e) => e.code === "MISSING_PARENT_GATE")).toBe(true);
    const unreciprocated = validateChoiceTree([gate(a, undefined, [b]), gate(b, undefined, [])]);
    expect(unreciprocated.some((e) => e.code === "UNRECIPROCATED_PARENT_CHILD")).toBe(true);
  });

  it("reports cycles", () => {
    const cyclic = validateChoiceTree([gate(a, c, [b]), gate(b, a, [c]), gate(c, b, [a])]);
    expect(cyclic.some((e) => e.code === "CHOICE_CYCLE_DETECTED")).toBe(true);
  });
});

describe("detectChoiceCycle", () => {
  it("returns null for an acyclic tree", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
    expect(detectChoiceCycle([gate(a, undefined, [b]), gate(b, a, [])])).toBeNull();
  });

  it("returns the cycle path for a cyclic tree", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
    const cycle = detectChoiceCycle([gate(a, b, [b]), gate(b, a, [a])]);
    expect(cycle).not.toBeNull();
    expect(cycle?.[0]).toBe(cycle?.at(-1));
    expect(cycle).toHaveLength(3);
  });
});
