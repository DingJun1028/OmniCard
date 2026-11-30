import { describe, expectTypeOf, it } from "vitest";
import {
  brandChoiceGateId,
  type ChoiceGate,
  type ChoiceGateId,
  type ParsedGateId
} from "../../src/index.js";

describe("ChoiceGateId type", () => {
  it("is a branded string", () => {
    const id: ChoiceGateId = brandChoiceGateId("GATE::EMBARGO::DC01-001::12::001");
    expectTypeOf(id).toExtend<string>();
    expectTypeOf<string>().not.toExtend<ChoiceGateId>();

    // @ts-expect-error plain strings are not ChoiceGateId (brand protection)
    const notBranded: ChoiceGateId = "GATE::EMBARGO::DC01-001::12::001";
    expectTypeOf(notBranded).toEqualTypeOf<ChoiceGateId>();
  });
});

describe("ChoiceGate type", () => {
  const id = brandChoiceGateId("GATE::EMBARGO::DC01-001::12::001");

  it("accepts a well-formed gate", () => {
    const gate: ChoiceGate = { gateId: id, childGateIds: [] };
    expectTypeOf(gate.gateId).toEqualTypeOf<ChoiceGateId>();
    expectTypeOf(gate.parentGateId).toEqualTypeOf<ChoiceGateId | undefined>();
    expectTypeOf(gate.childGateIds).toEqualTypeOf<ChoiceGateId[]>();

    const withParent: ChoiceGate = { gateId: id, parentGateId: id, childGateIds: [id] };
    expectTypeOf(withParent.parentGateId).toEqualTypeOf<ChoiceGateId | undefined>();
  });

  it("rejects missing fields", () => {
    // @ts-expect-error childGateIds is required
    const missing: ChoiceGate = { gateId: id };
    // @ts-expect-error gateId is required
    const missingId: ChoiceGate = { childGateIds: [] };
    expectTypeOf(missing).toEqualTypeOf<ChoiceGate>();
    expectTypeOf(missingId).toEqualTypeOf<ChoiceGate>();
  });

  it("rejects wrong field types", () => {
    // @ts-expect-error childGateIds must be ChoiceGateId[]
    const wrongChildren: ChoiceGate = { gateId: id, childGateIds: ["x"] };
    // @ts-expect-error parentGateId must be a ChoiceGateId
    const wrongParent: ChoiceGate = { gateId: id, parentGateId: "x", childGateIds: [] };
    expectTypeOf(wrongChildren).toEqualTypeOf<ChoiceGate>();
    expectTypeOf(wrongParent).toEqualTypeOf<ChoiceGate>();
  });

  it("rejects excess properties", () => {
    // @ts-expect-error excess property
    const excess: ChoiceGate = { gateId: id, childGateIds: [], extra: true };
    expectTypeOf(excess).toEqualTypeOf<ChoiceGate>();
  });
});

describe("ParsedGateId type", () => {
  const id = brandChoiceGateId("GATE::EMBARGO::DC01-001::12::001");

  it("accepts a well-formed parsed id", () => {
    const parsed: ParsedGateId = {
      raw: id,
      category: "EMBARGO",
      source: { id: "DC01-001" },
      turn: 12,
      sequence: 1
    };
    expectTypeOf(parsed.raw).toEqualTypeOf<ChoiceGateId>();
    expectTypeOf(parsed.category).toEqualTypeOf<string>();
    expectTypeOf(parsed.source.id).toEqualTypeOf<string>();
    expectTypeOf(parsed.turn).toEqualTypeOf<number>();
    expectTypeOf(parsed.sequence).toEqualTypeOf<number>();
  });

  it("rejects missing and wrong fields", () => {
    // @ts-expect-error source is required
    const missingSource: ParsedGateId = { raw: id, category: "EMBARGO", turn: 12, sequence: 1 };
    const wrongTurn: ParsedGateId = {
      raw: id,
      category: "EMBARGO",
      source: { id: "DC01-001" },
      // @ts-expect-error turn must be a number
      turn: "12",
      sequence: 1
    };
    expectTypeOf(missingSource).toEqualTypeOf<ParsedGateId>();
    expectTypeOf(wrongTurn).toEqualTypeOf<ParsedGateId>();
  });

  it("rejects excess and nested excess properties", () => {
    const excess: ParsedGateId = {
      raw: id,
      category: "EMBARGO",
      source: { id: "DC01-001" },
      turn: 12,
      sequence: 1,
      // @ts-expect-error excess property
      extra: 1
    };
    const nestedExcess: ParsedGateId = {
      raw: id,
      category: "EMBARGO",
      source: {
        id: "DC01-001",
        // @ts-expect-error nested excess property inside source
        extra: 1
      },
      turn: 12,
      sequence: 1
    };
    expectTypeOf(excess).toEqualTypeOf<ParsedGateId>();
    expectTypeOf(nestedExcess).toEqualTypeOf<ParsedGateId>();
  });
});
