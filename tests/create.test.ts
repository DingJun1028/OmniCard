import { describe, expect, it } from "vitest";
import { createChoiceGateId, parseChoiceGateId, ValidationError } from "../src/index.js";

describe("createChoiceGateId", () => {
  it("creates a canonical gate id", () => {
    const id = createChoiceGateId({ category: "embargo", sourceId: "dc01-001", turn: 12, sequence: 1 });
    expect(id).toBe("GATE::EMBARGO::DC01-001::12::001");
  });

  it("matches the manual examples", () => {
    expect(createChoiceGateId({ category: "TIMELINE", sourceId: "OMEGA", turn: 5, sequence: 2 })).toBe(
      "GATE::TIMELINE::OMEGA::5::002"
    );
    expect(
      createChoiceGateId({ category: "ARTIFACT_REPLACE", sourceId: "DC01-022", turn: 7, sequence: 3 })
    ).toBe("GATE::ARTIFACT_REPLACE::DC01-022::7::003");
  });

  it("pads sequence to three digits", () => {
    const parsed = parseChoiceGateId(
      createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 1, sequence: 42 })
    );
    expect(parsed.sequence).toBe(42);
  });

  it("rejects negative or non-integer numbers", () => {
    expect(() => createChoiceGateId({ category: "A", sourceId: "B", turn: -1, sequence: 1 })).toThrow(
      ValidationError
    );
    expect(() => createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1.5 })).toThrow(
      ValidationError
    );
  });

  it("rejects invalid category characters", () => {
    expect(() => createChoiceGateId({ category: "bad category!", sourceId: "B", turn: 1, sequence: 1 })).toThrow(
      ValidationError
    );
  });
});
