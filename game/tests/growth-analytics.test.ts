import { describe, expect, it } from "vitest";
import {
  createChoiceGateId,
  SelfAwakeningMonitor
} from "../../src/index.js";
import type { ChoiceGate } from "../../src/index.js";
import { simulateWithGrowth } from "./helpers/growth-sim.js";

const gate = (gateId: string, parentGateId?: string, childGateIds: string[] = []): ChoiceGate => ({
  gateId: gateId as never,
  ...(parentGateId !== undefined ? { parentGateId: parentGateId as never } : {}),
  childGateIds: childGateIds as never[]
});

describe("self-growth analytics over headless playtests", () => {
  it("accumulates samples and awakening levels across difficulty presets", () => {
    const monitor = new SelfAwakeningMonitor();
    const easy = simulateWithGrowth(20, "easy", 5000, monitor);
    const hard = simulateWithGrowth(20, "hard", 6000, monitor);

    expect(monitor.sampleCount).toBe(40);
    expect(monitor.awakeningLevel).toBeGreaterThanOrEqual(1);
    expect(monitor.winRate).toBeGreaterThanOrEqual(0);
    expect(monitor.winRate).toBeLessThanOrEqual(1);
    expect(monitor.winRate).toBeCloseTo((easy.wins + hard.wins) / 40);

    const suggestion = monitor.suggestConfig(5);
    expect(["difficulty:easy", "difficulty:hard"]).toContain(suggestion);
  });

  it("suggests the stronger preset and survives serialization", () => {
    const monitor = new SelfAwakeningMonitor();
    simulateWithGrowth(15, "easy", 7000, monitor);
    simulateWithGrowth(15, "hard", 8000, monitor);

    const restored = SelfAwakeningMonitor.fromJSON(JSON.parse(JSON.stringify(monitor.toJSON())));
    expect(restored.sampleCount).toBe(30);
    expect(restored.suggestConfig(5)).toBe(monitor.suggestConfig(5));
    expect(restored.awakeningLevelName).toBe(monitor.awakeningLevelName);
  });

  it("keeps eternal vigilance over the game's own gate stack", () => {
    const monitor = new SelfAwakeningMonitor();
    const a = createChoiceGateId({ category: "TURN", sourceId: "SIM", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "TURN", sourceId: "SIM", turn: 2, sequence: 1 });
    expect(monitor.diagnose([gate(a, undefined, [b]), gate(b, a, [])])).toEqual([]);
    expect(monitor.diagnose([gate(a, b, [b]), gate(b, a, [a])]).length).toBeGreaterThan(0);
  });
});
