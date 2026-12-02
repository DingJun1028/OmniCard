import { describe, expect, it } from "vitest";
import {
  AWAKENING_LEVELS,
  createChoiceGateId,
  SelfAwakeningMonitor,
  validateChoiceTree
} from "../src/index.js";
import type { ChoiceGate } from "../src/index.js";

const gate = (gateId: string, parentGateId?: string, childGateIds: string[] = []): ChoiceGate => ({
  gateId: gateId as never,
  ...(parentGateId !== undefined ? { parentGateId: parentGateId as never } : {}),
  childGateIds: childGateIds as never[]
});

const recordMany = (monitor: SelfAwakeningMonitor, configHash: string, n: number, winRatio: number): void => {
  for (let i = 0; i < n; i += 1) {
    monitor.record({ configHash, won: i % 10 < winRatio * 10 });
  }
};

describe("SelfAwakeningMonitor.record / winRate", () => {
  it("starts empty with winRate 0", () => {
    const monitor = new SelfAwakeningMonitor();
    expect(monitor.sampleCount).toBe(0);
    expect(monitor.winRate).toBe(0);
  });

  it("computes win rate across samples", () => {
    const monitor = new SelfAwakeningMonitor();
    monitor.record({ configHash: "a", won: true });
    monitor.record({ configHash: "a", won: false });
    monitor.record({ configHash: "b", won: true });
    expect(monitor.sampleCount).toBe(3);
    expect(monitor.winRate).toBeCloseTo(2 / 3);
  });
});

describe("SelfAwakeningMonitor awakening levels", () => {
  it("progresses through each threshold in AWAKENING_LEVELS", () => {
    const monitor = new SelfAwakeningMonitor();
    expect(AWAKENING_LEVELS).toEqual([10, 50, 200, 1000]);
    expect(monitor.awakeningLevel).toBe(0);
    expect(monitor.awakened).toBe(false);

    recordMany(monitor, "a", 9, 1);
    expect(monitor.awakeningLevel).toBe(0);

    recordMany(monitor, "a", 1, 1);
    expect(monitor.awakeningLevel).toBe(1);
    expect(monitor.awakened).toBe(false);

    recordMany(monitor, "a", 40, 1);
    expect(monitor.awakeningLevel).toBe(2);

    recordMany(monitor, "a", 150, 1);
    expect(monitor.awakeningLevel).toBe(3);
    expect(monitor.awakened).toBe(false);

    recordMany(monitor, "a", 800, 1);
    expect(monitor.awakeningLevel).toBe(4);
    expect(monitor.awakened).toBe(true);
  });
});

describe("SelfAwakeningMonitor.suggestConfig", () => {
  it("returns null when no config reaches minSamples", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "a", 4, 1);
    expect(monitor.suggestConfig(5)).toBeNull();
  });

  it("picks the highest win-rate config among sufficiently sampled ones", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "low", 10, 0.2);
    recordMany(monitor, "high", 10, 0.9);
    recordMany(monitor, "mid", 6, 0.5);
    expect(monitor.suggestConfig(5)).toBe("high");
  });

  it("ignores configs below minSamples even with perfect win rate", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "tiny-perfect", 2, 1);
    recordMany(monitor, "big-mediocre", 10, 0.5);
    expect(monitor.suggestConfig(5)).toBe("big-mediocre");
  });
});

describe("SelfAwakeningMonitor.diagnose (eternal vigilance)", () => {
  it("returns no errors for a valid tree", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
    const monitor = new SelfAwakeningMonitor();
    expect(monitor.diagnose([gate(a, undefined, [b]), gate(b, a, [])])).toEqual([]);
  });

  it("surfaces cycle errors", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
    const monitor = new SelfAwakeningMonitor();
    const errors = monitor.diagnose([gate(a, b, [b]), gate(b, a, [a])]);
    expect(errors.length).toBeGreaterThan(0);
    expect(validateChoiceTree([gate(a, b, [b]), gate(b, a, [a])]).map((e) => e.code)).toEqual(
      errors.map((e) => e.code)
    );
  });

  it("surfaces unknown parent errors", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const ghost = createChoiceGateId({ category: "A", sourceId: "S", turn: 9, sequence: 9 });
    const monitor = new SelfAwakeningMonitor();
    const errors = monitor.diagnose([gate(a, ghost, [])]);
    expect(errors.some((e) => e.code === "MISSING_PARENT_GATE")).toBe(true);
  });
});
