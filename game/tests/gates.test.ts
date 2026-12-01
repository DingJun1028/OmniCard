import { describe, expect, it } from "vitest";
import { cardGateId, timelineGateId } from "../src/gates.js";
import { parseChoiceGateId, validateChoiceGateId } from "../../src/index.js";

describe("game gate ids", () => {
  it("builds card gate ids in the spec format", () => {
    const id = cardGateId("OMNI-001", 1, 2);
    expect(id).toBe("GATE::CARD_PLAY::OMNI-001::1::002");
    expect(validateChoiceGateId(id)).toEqual([]);
    expect(parseChoiceGateId(id)).toMatchObject({
      category: "CARD_PLAY",
      source: { id: "OMNI-001" },
      turn: 1,
      sequence: 2
    });
  });

  it("builds timeline gate ids matching the spec example", () => {
    expect(timelineGateId(5, 2)).toBe("GATE::TIMELINE::OMEGA::5::002");
  });
});
