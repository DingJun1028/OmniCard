import { describe, expect, it } from "vitest";
import {
  normalizeGateId,
  normalizeGatePart,
  normalizeSourceId,
  ValidationError
} from "../src/index.js";

describe("normalizeGatePart", () => {
  it("uppercases and converts whitespace to underscores", () => {
    expect(normalizeGatePart("artifact replace")).toBe("ARTIFACT_REPLACE");
    expect(normalizeGatePart("  embargo ")).toBe("EMBARGO");
  });

  it("rejects invalid characters", () => {
    expect(() => normalizeGatePart("bad/part")).toThrow(ValidationError);
    expect(() => normalizeGatePart("__leading")).toThrow(ValidationError);
  });
});

describe("normalizeSourceId", () => {
  it("uppercases and trims", () => {
    expect(normalizeSourceId(" dc01-001 ")).toBe("DC01-001");
    expect(normalizeSourceId("omega")).toBe("OMEGA");
  });

  it("rejects invalid characters", () => {
    expect(() => normalizeSourceId("dc 01")).toThrow(ValidationError);
    expect(() => normalizeSourceId("-DC01")).toThrow(ValidationError);
  });
});

describe("normalizeGateId", () => {
  it("accepts a valid gate id and returns it trimmed", () => {
    expect(normalizeGateId("  GATE::EMBARGO::DC01-001::12::001\n")).toBe("GATE::EMBARGO::DC01-001::12::001");
  });

  it("rejects malformed ids", () => {
    expect(() => normalizeGateId("GATE::EMBARGO::DC01-001::12")).toThrow(ValidationError);
    expect(() => normalizeGateId("embarko::x")).toThrow(ValidationError);
  });
});
