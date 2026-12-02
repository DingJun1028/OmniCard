import { describe, expect, expectTypeOf, it } from "vitest";
import type { ChoiceGate, ChoiceGateId, ParsedGateId } from "../../src/index.js";
import { createChoiceGateId } from "../../src/index.js";

describe("type tests: ChoiceGateId", () => {
  it("is a branded string", () => {
    expectTypeOf<ChoiceGateId>().toMatchTypeOf<string>();
    expectTypeOf<ChoiceGateId>().not.toMatchTypeOf<"GATE::A::B::1::001">();
    // @ts-expect-error plain string is not a ChoiceGateId
    const bad: ChoiceGateId = "GATE::A::B::1::001";
    expect(bad).toBe("GATE::A::B::1::001");
    const id = createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1 });
    expectTypeOf(id).toEqualTypeOf<ChoiceGateId>();
  });
});

describe("type tests: ChoiceGate", () => {
  it("accepts a full gate", () => {
    const id = createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1 });
    const gate: ChoiceGate = { gateId: id, parentGateId: id, childGateIds: [id] };
    expectTypeOf(gate.gateId).toEqualTypeOf<ChoiceGateId>();
    expectTypeOf(gate.childGateIds).toEqualTypeOf<ChoiceGateId[]>();
  });

  it("allows omitting parentGateId but not assigning undefined explicitly", () => {
    const id = createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1 });
    const gate: ChoiceGate = { gateId: id, childGateIds: [] };
    expect(gate.parentGateId).toBeUndefined();
    // @ts-expect-error exactOptionalPropertyTypes forbids explicit undefined
    const withUndefined: ChoiceGate = { gateId: id, parentGateId: undefined, childGateIds: [] };
    expect(withUndefined).toBeTruthy();
  });

  it("rejects missing fields, wrong types and extra fields", () => {
    const id = createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1 });
    // @ts-expect-error missing gateId and childGateIds
    const missing: ChoiceGate = {};
    // @ts-expect-error gateId must be ChoiceGateId
    const wrongType: ChoiceGate = { gateId: "raw", childGateIds: [] };
    const extra: ChoiceGate = {
      gateId: id,
      childGateIds: [],
      // @ts-expect-error extra field not allowed
      bogus: 1
    };
    const nestedExtra: ChoiceGate = {
      gateId: id,
      childGateIds: [
        // @ts-expect-error nested extra field not allowed
        { gateId: id, childGateIds: [], extra: 2 }
      ]
    };
    expect([missing, wrongType, extra, nestedExtra]).toBeTruthy();
  });
});

describe("type tests: ParsedGateId", () => {
  it("has the documented shape", () => {
    expectTypeOf<ParsedGateId["raw"]>().toEqualTypeOf<ChoiceGateId>();
    expectTypeOf<ParsedGateId["category"]>().toEqualTypeOf<string>();
    expectTypeOf<ParsedGateId["source"]>().toEqualTypeOf<{ id: string }>();
    expectTypeOf<ParsedGateId["turn"]>().toEqualTypeOf<number>();
    expectTypeOf<ParsedGateId["sequence"]>().toEqualTypeOf<number>();
    const parsed: ParsedGateId = {
      raw: createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1 }),
      category: "A",
      source: { id: "B" },
      turn: 1,
      sequence: 1
    };
    const extra: ParsedGateId = {
      ...parsed,
      // @ts-expect-error extra field not allowed
      bogus: true
    };
    expect(extra).toBeTruthy();
  });
});
