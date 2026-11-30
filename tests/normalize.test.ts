import { describe, expect, it } from "vitest";
import {
  normalizeGateId,
  normalizeGatePart,
  normalizeSourceId
} from "../src/normalize/normalize.js";
import { ValidationError, ValidationErrorCode } from "../src/errors/validation-error.js";

describe("normalizeGatePart", () => {
  it("uppercases, trims and folds whitespace to underscores", () => {
    expect(normalizeGatePart("embargo")).toBe("EMBARGO");
    expect(normalizeGatePart("  artifact replace  ")).toBe("ARTIFACT_REPLACE");
    expect(normalizeGatePart("timeline")).toBe("TIMELINE");
  });

  it("strips characters outside the gate alphabet", () => {
    expect(normalizeGatePart("embargo!")).toBe("EMBARGO");
    expect(normalizeGatePart("a.b")).toBe("AB");
  });
});

describe("normalizeSourceId", () => {
  it("uppercases and folds whitespace to hyphens", () => {
    expect(normalizeSourceId("dc01 001")).toBe("DC01-001");
    expect(normalizeSourceId("omega")).toBe("OMEGA");
  });

  it("collapses repeated and edge hyphens", () => {
    expect(normalizeSourceId("dc01--022")).toBe("DC01-022");
    expect(normalizeSourceId("-dc01-")).toBe("DC01");
  });
});

describe("normalizeGateId", () => {
  it("canonicalizes a loosely formatted gate id", () => {
    expect(normalizeGateId("gate::embargo::dc01 001::012::7")).toBe(
      "GATE::EMBARGO::DC01-001::12::007"
    );
    expect(normalizeGateId("GATE::TIMELINE::OMEGA::5::002")).toBe(
      "GATE::TIMELINE::OMEGA::5::002"
    );
  });

  it("throws ValidationError for malformed ids", () => {
    expect(() => normalizeGateId("not-a-gate-id")).toThrow(ValidationError);
    expect(() => normalizeGateId("GATE::EMBARGO::DC01-001::12")).toThrow(ValidationError);
    try {
      normalizeGateId("GATE::1BAD::DC01-001::12::001");
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).code).toBe(ValidationErrorCode.GateIdCategoryInvalid);
    }
    try {
      normalizeGateId("GATE::EMBARGO::DC01-001::12::1234");
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).code).toBe(ValidationErrorCode.GateIdSequenceInvalid);
    }
  });
});
