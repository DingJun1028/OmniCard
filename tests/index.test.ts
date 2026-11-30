import { describe, expect, it } from "vitest";
import * as api from "../src/index.js";

describe("public API surface", () => {
  it("exposes the documented entry points", () => {
    for (const name of [
      "createChoiceGateId",
      "normalizeGatePart",
      "normalizeSourceId",
      "normalizeGateId",
      "validateChoiceGateId",
      "assertChoiceGateId",
      "isChoiceGateId",
      "validateChoiceTree",
      "detectChoiceCycle",
      "parseChoiceGateId",
      "pushChoiceGate",
      "peekChoiceGate",
      "popChoiceGate",
      "createContextDiff",
      "validateDiffFixture",
      "typeboxErrorsToValidationErrors",
      "DiffFixtureSchema",
      "parseJsonWithSourceMap",
      "pointerToLocation",
      "formatGitHubErrorAnnotation",
      "formatGitHubAnnotations",
      "renderGitHubSummary",
      "appendGitHubSummary",
      "ValidationError",
      "ValidationErrorCode",
      "brandChoiceGateId",
      "isValidationError"
    ] as const) {
      expect(typeof (api as Record<string, unknown>)[name]).not.toBe("undefined");
    }
  });
});
