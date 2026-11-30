import { describe, expect, it } from "vitest";
import { createChoiceGateId } from "../src/create/create-choice-gate-id.js";
import { ValidationError } from "../src/errors/validation-error.js";

describe("createChoiceGateId", () => {
  it("creates a gate id from the spec examples", () => {
    expect(
      createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 12, sequence: 1 })
    ).toBe("GATE::EMBARGO::DC01-001::12::001");
    expect(
      createChoiceGateId({ category: "TIMELINE", sourceId: "OMEGA", turn: 5, sequence: 2 })
    ).toBe("GATE::TIMELINE::OMEGA::5::002");
    expect(
      createChoiceGateId({
        category: "ARTIFACT_REPLACE",
        sourceId: "DC01-022",
        turn: 7,
        sequence: 3
      })
    ).toBe("GATE::ARTIFACT_REPLACE::DC01-022::7::003");
  });

  it("zero-pads the sequence to three digits", () => {
    expect(
      createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 1, sequence: 7 })
    ).toBe("GATE::EMBARGO::DC01-001::1::007");
    expect(
      createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 1, sequence: 999 })
    ).toBe("GATE::EMBARGO::DC01-001::1::999");
    expect(
      createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 0, sequence: 0 })
    ).toBe("GATE::EMBARGO::DC01-001::0::000");
  });

  it("normalizes category and source id", () => {
    expect(
      createChoiceGateId({
        category: "artifact replace",
        sourceId: "dc01 022",
        turn: 7,
        sequence: 3
      })
    ).toBe("GATE::ARTIFACT_REPLACE::DC01-022::7::003");
  });

  it("rejects out-of-range turn and sequence", () => {
    expect(() =>
      createChoiceGateId({ category: "A", sourceId: "B", turn: -1, sequence: 1 })
    ).toThrow(ValidationError);
    expect(() =>
      createChoiceGateId({ category: "A", sourceId: "B", turn: 1.5, sequence: 1 })
    ).toThrow(ValidationError);
    expect(() =>
      createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: 1000 })
    ).toThrow(ValidationError);
    expect(() =>
      createChoiceGateId({ category: "A", sourceId: "B", turn: 1, sequence: -1 })
    ).toThrow(ValidationError);
  });

  it("rejects categories that cannot be normalized into a valid pattern", () => {
    expect(() =>
      createChoiceGateId({ category: "1INVALID", sourceId: "B", turn: 1, sequence: 1 })
    ).toThrow(ValidationError);
    expect(() =>
      createChoiceGateId({ category: "", sourceId: "B", turn: 1, sequence: 1 })
    ).toThrow(ValidationError);
  });
});
