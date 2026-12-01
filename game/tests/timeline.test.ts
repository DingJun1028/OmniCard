import { describe, expect, it } from "vitest";
import { buildTurnTimeline, phaseAt, validateTimeline } from "../src/timeline.js";
import { PHASES } from "../src/types.js";
import { detectChoiceCycle, parseChoiceGateId, validateChoiceTree } from "../../src/index.js";

describe("buildTurnTimeline", () => {
  it("chains the four phases as parent/child gates", () => {
    const gates = buildTurnTimeline(5);
    expect(gates).toHaveLength(PHASES.length);
    expect(validateChoiceTree(gates)).toEqual([]);
    expect(detectChoiceCycle(gates)).toBeNull();
    expect(gates[0]?.parentGateId).toBeUndefined();
    for (let i = 1; i < gates.length; i++) {
      expect(gates[i]?.parentGateId).toBe(gates[i - 1]?.gateId);
      expect(gates[i - 1]?.childGateIds).toContain(gates[i]?.gateId);
    }
  });

  it("embeds the turn in every phase gate id", () => {
    for (const gate of buildTurnTimeline(7)) {
      expect(parseChoiceGateId(gate.gateId).turn).toBe(7);
      expect(parseChoiceGateId(gate.gateId).category).toBe("TIMELINE");
    }
  });

  it("phaseAt returns the gate for a phase", () => {
    const gates = buildTurnTimeline(1);
    expect(phaseAt(gates, "MAIN")?.gateId).toBe("GATE::TIMELINE::OMEGA::1::002");
    expect(() => validateTimeline(gates)).not.toThrow();
  });

  it("rejects non-positive turns", () => {
    expect(() => buildTurnTimeline(0)).toThrow(RangeError);
  });
});
