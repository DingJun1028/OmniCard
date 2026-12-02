import { describe, expect, it } from "vitest";
import { createChoiceGateId, parseChoiceGateId, ValidationError } from "../src/index.js";

describe("parseChoiceGateId", () => {
  it("parses a valid gate id into parts", () => {
    const id = createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 12, sequence: 1 });
    expect(parseChoiceGateId(id)).toEqual({
      raw: "GATE::EMBARGO::DC01-001::12::001",
      category: "EMBARGO",
      source: { id: "DC01-001" },
      turn: 12,
      sequence: 1
    });
  });

  it("throws ValidationError for malformed ids", () => {
    expect(() => parseChoiceGateId("GATE::EMBARGO::DC01-001::12" as never)).toThrow(ValidationError);
    expect(() => parseChoiceGateId("not-a-gate" as never)).toThrow(ValidationError);
  });
});
