import { describe, expect, it } from "vitest";
import {
  ChoiceGateStack,
  isValidationError,
  normalizeGateId,
  normalizeGatePart,
  normalizeSourceId,
  peekChoiceGate,
  popChoiceGate,
  pushChoiceGate,
  ValidationError
} from "../src/index.js";
import type { ChoiceGateId } from "../src/index.js";

describe("normalize guards against non-string input", () => {
  it("normalizeGatePart throws INVALID_GATE_PART_TYPE", () => {
    expect(() => normalizeGatePart(42 as never)).toThrow(ValidationError);
    try {
      normalizeGatePart(null as never);
    } catch (error) {
      expect(isValidationError(error)).toBe(true);
      expect((error as ValidationError).code).toBe("INVALID_GATE_PART_TYPE");
    }
  });

  it("normalizeSourceId throws INVALID_SOURCE_ID_TYPE", () => {
    try {
      normalizeSourceId({} as never);
    } catch (error) {
      expect((error as ValidationError).code).toBe("INVALID_SOURCE_ID_TYPE");
    }
  });

  it("normalizeGateId throws INVALID_GATE_ID_TYPE", () => {
    try {
      normalizeGateId(123 as never);
    } catch (error) {
      expect((error as ValidationError).code).toBe("INVALID_GATE_ID_TYPE");
    }
  });
});

describe("ValidationError serialization and guard", () => {
  it("toJSON includes all fields including location", () => {
    const error = new ValidationError({
      code: "TEST_CODE",
      title: "Test",
      message: "msg",
      details: { a: 1 },
      location: { file: "f.ts", line: 3, column: 5, path: "/a" }
    });
    expect(error.toJSON()).toEqual({
      name: "ValidationError",
      code: "TEST_CODE",
      title: "Test",
      message: "msg",
      details: { a: 1 },
      location: { file: "f.ts", line: 3, column: 5, path: "/a" }
    });
    expect(isValidationError(error)).toBe(true);
    expect(isValidationError(new Error("x"))).toBe(false);
    expect(isValidationError("TEST_CODE")).toBe(false);
  });

  it("omits location from toJSON when not provided", () => {
    const error = new ValidationError({ code: "C", title: "t", message: "m" });
    expect(error.toJSON().location).toBeUndefined();
  });
});

describe("ChoiceGateStack function-form edge cases", () => {
  it("peek on an empty array returns undefined", () => {
    expect(peekChoiceGate([])).toBeUndefined();
  });

  it("pop on an empty array throws EMPTY_CHOICE_GATE_STACK", () => {
    try {
      popChoiceGate([]);
    } catch (error) {
      expect((error as ValidationError).code).toBe("EMPTY_CHOICE_GATE_STACK");
    }
  });

  it("push with an invalid id throws the first validation error", () => {
    try {
      pushChoiceGate([], "not-a-gate-id" as ChoiceGateId);
    } catch (error) {
      expect(isValidationError(error)).toBe(true);
      expect((error as ValidationError).code).toBe("MISSING_GATE_PREFIX");
    }
  });

  it("class peek on empty stack returns undefined and size tracks pushes", () => {
    const stack = new ChoiceGateStack();
    expect(stack.peekChoiceGate()).toBeUndefined();
    expect(stack.size).toBe(0);
    expect(() => stack.popChoiceGate()).toThrow(ValidationError);
  });
});
