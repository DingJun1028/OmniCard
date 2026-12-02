import { describe, expect, it } from "vitest";
import {
  createGateReport,
  reportResultFromErrors,
  renderGateReport,
  validateChoiceGateId,
  validateChoiceTree,
  createChoiceGateId
} from "../src/index.js";

describe("report", () => {
  it("builds a pass result from no errors", () => {
    const result = reportResultFromErrors("ids", validateChoiceGateId("GATE::EMBARGO::DC01-001::12::001"));
    expect(result.status).toBe("pass");
  });

  it("builds a fail result with details from errors", () => {
    const result = reportResultFromErrors("ids", validateChoiceGateId("bad"));
    expect(result.status).toBe("fail");
    expect(result.detail).toContain("MISSING_GATE_PREFIX");
  });

  it("aggregates counts and renders a summary", () => {
    const a = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 1 });
    const b = createChoiceGateId({ category: "A", sourceId: "S", turn: 1, sequence: 2 });
    const report = createGateReport([
      reportResultFromErrors("tree", validateChoiceTree([{ gateId: a, childGateIds: [b] }, { gateId: b, parentGateId: a, childGateIds: [] }])),
      { name: "skipped check", status: "skip" },
      reportResultFromErrors("bad id", validateChoiceGateId("nope"))
    ]);
    expect(report.pass).toBe(1);
    expect(report.fail).toBe(1);
    expect(report.skip).toBe(1);
    const rendered = renderGateReport(report);
    expect(rendered).toContain("✅");
    expect(rendered).toContain("❌");
    expect(rendered).toContain("⏭️");
  });
});
