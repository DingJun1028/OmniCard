import { describe, expect, it } from "vitest";
import { runDemo } from "../src/demo.js";

describe("runDemo (local playable game)", () => {
  it("plays a full deterministic game", () => {
    const a = runDemo();
    const b = runDemo();
    expect(a.status).toBe(b.status);
    expect(a.log).toEqual(b.log);
    expect(a.turns).toBeGreaterThan(0);
    expect(a.log.length).toBeGreaterThan(0);
    expect(a.snapshot.playedGateIds.length).toBeGreaterThan(0);
    expect(["won", "lost", "in_progress"]).toContain(a.status);
  });

  it("respects maxTurns", () => {
    const result = runDemo({ maxTurns: 1 });
    expect(result.turns).toBeLessThanOrEqual(1);
  });
});
