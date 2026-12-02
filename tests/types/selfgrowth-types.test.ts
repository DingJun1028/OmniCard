import { describe, expect, expectTypeOf, it } from "vitest";
import type { GrowthSample, SelfAwakeningSnapshot } from "../../src/index.js";

describe("type tests: GrowthSample", () => {
  it("accepts a minimal sample and optional score", () => {
    const minimal: GrowthSample = { configHash: "a", won: true };
    expect(minimal.score).toBeUndefined();
    const full: GrowthSample = { configHash: "a", won: false, score: 42 };
    expectTypeOf(full.score).toEqualTypeOf<number | undefined>();
    expectTypeOf(full.configHash).toEqualTypeOf<string>();
    expectTypeOf(full.won).toEqualTypeOf<boolean>();
  });

  it("rejects missing fields, wrong types and extra fields", () => {
    // @ts-expect-error missing won
    const missing: GrowthSample = { configHash: "a" };
    // @ts-expect-error won must be boolean
    const wrongType: GrowthSample = { configHash: "a", won: "yes" };
    // @ts-expect-error excess property
    const extra: GrowthSample = { configHash: "a", won: true, extra: 1 };
    // @ts-expect-error exactOptionalPropertyTypes forbids explicit undefined
    const explicitUndefined: GrowthSample = { configHash: "a", won: true, score: undefined };
    expect(missing).toBeTruthy();
    expect(wrongType).toBeTruthy();
    expect(extra).toBeTruthy();
    expect(explicitUndefined).toBeTruthy();
  });
});

describe("type tests: SelfAwakeningSnapshot", () => {
  it("has the serialized shape", () => {
    const snapshot: SelfAwakeningSnapshot = {
      samples: 10,
      wins: 7,
      byConfig: { a: { n: 10, wins: 7, score: 120 } }
    };
    expectTypeOf(snapshot.samples).toEqualTypeOf<number>();
    expectTypeOf(snapshot.byConfig).toEqualTypeOf<Record<string, { n: number; wins: number; score: number }>>();
    expect(snapshot.wins).toBe(7);
  });
});
