import { describe, expect, it } from "vitest";
import {
  AWAKENING_LEVELS,
  AWAKENING_LEVEL_ETERNAL,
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

  it("names each awakening level", () => {
    const monitor = new SelfAwakeningMonitor();
    expect(monitor.awakeningLevelName).toBe("dormant");
    recordMany(monitor, "a", AWAKENING_LEVEL_ETERNAL, 1);
    expect(monitor.awakeningLevelName).toBe("eternal");
  });
});

describe("SelfAwakeningMonitor serialization", () => {
  it("round-trips through toJSON/fromJSON preserving all state", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "low", 10, 0.2);
    recordMany(monitor, "high", 12, 0.9);

    const restored = SelfAwakeningMonitor.fromJSON(monitor.toJSON());
    expect(restored.sampleCount).toBe(monitor.sampleCount);
    expect(restored.winRate).toBeCloseTo(monitor.winRate);
    expect(restored.awakeningLevel).toBe(monitor.awakeningLevel);
    expect(restored.awakeningLevelName).toBe(monitor.awakeningLevelName);
    expect(restored.suggestConfig(5)).toBe(monitor.suggestConfig(5));

    restored.record({ configHash: "high", won: true });
    expect(restored.sampleCount).toBe(monitor.sampleCount + 1);
    expect(monitor.sampleCount).toBe(22);
  });

  it("survives a JSON string round-trip", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "a", 60, 0.5);
    const restored = SelfAwakeningMonitor.fromJSON(JSON.parse(JSON.stringify(monitor.toJSON())));
    expect(restored.sampleCount).toBe(60);
    expect(restored.awakeningLevel).toBe(2);
  });
});

describe("SelfAwakeningMonitor.reset", () => {
  it("clears all accumulated state", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "a", 60, 1);
    expect(monitor.sampleCount).toBe(60);
    monitor.reset();
    expect(monitor.sampleCount).toBe(0);
    expect(monitor.winRate).toBe(0);
    expect(monitor.awakeningLevel).toBe(0);
    expect(monitor.awakeningLevelName).toBe("dormant");
    expect(monitor.awakened).toBe(false);
    expect(monitor.suggestConfig(1)).toBeNull();
    monitor.record({ configHash: "b", won: true });
    expect(monitor.sampleCount).toBe(1);
    expect(monitor.winRate).toBe(1);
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

  it("breaks win-rate ties by average score", () => {
    const monitor = new SelfAwakeningMonitor();
    for (let i = 0; i < 10; i += 1) {
      monitor.record({ configHash: "low-score", won: i < 5, score: 10 });
      monitor.record({ configHash: "high-score", won: i < 5, score: 99 });
    }
    expect(monitor.suggestConfig(5)).toBe("high-score");
  });
});

describe("SelfAwakeningMonitor.suggestConfigDetail", () => {
  it("returns null when no config reaches minSamples", () => {
    const monitor = new SelfAwakeningMonitor();
    recordMany(monitor, "a", 4, 1);
    expect(monitor.suggestConfigDetail(5)).toBeNull();
  });

  it("returns full stats for the best config and stays consistent with suggestConfig", () => {
    const monitor = new SelfAwakeningMonitor();
    for (let i = 0; i < 10; i += 1) {
      monitor.record({ configHash: "low", won: i < 2, score: 8 });
      monitor.record({ configHash: "high", won: i < 9, score: 4 });
    }
    const detail = monitor.suggestConfigDetail(5);
    expect(detail).not.toBeNull();
    expect(detail?.configHash).toBe("high");
    expect(detail?.n).toBe(10);
    expect(detail?.wins).toBe(9);
    expect(detail?.winRate).toBeCloseTo(0.9);
    expect(detail?.avgScore).toBeCloseTo(4);
    expect(monitor.suggestConfig(5)).toBe(detail?.configHash);
  });

  it("breaks win-rate ties by higher average score", () => {
    const monitor = new SelfAwakeningMonitor();
    for (let i = 0; i < 10; i += 1) {
      monitor.record({ configHash: "low-score", won: i < 5, score: 10 });
      monitor.record({ configHash: "high-score", won: i < 5, score: 99 });
    }
    expect(monitor.suggestConfigDetail(5)?.configHash).toBe("high-score");
    expect(monitor.suggestConfigDetail(5)?.avgScore).toBeCloseTo(99);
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
