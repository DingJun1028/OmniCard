import { describe, expect, it } from "vitest";
import {
  ChoiceGateStack,
  createChoiceGateId,
  peekChoiceGate,
  popChoiceGate,
  pushChoiceGate,
  ValidationError
} from "../src/index.js";

const id = (seq: number) => createChoiceGateId({ category: "EMBARGO", sourceId: "DC01-001", turn: 1, sequence: seq });

describe("ChoiceGateStack", () => {
  it("pushes, peeks and pops in LIFO order", () => {
    const stack = new ChoiceGateStack();
    stack.pushChoiceGate(id(1));
    stack.pushChoiceGate(id(2));
    expect(stack.size).toBe(2);
    expect(stack.peekChoiceGate()).toBe(id(2));
    expect(stack.popChoiceGate()).toBe(id(2));
    expect(stack.peekChoiceGate()).toBe(id(1));
  });

  it("throws when popping an empty stack", () => {
    const stack = new ChoiceGateStack();
    expect(() => stack.popChoiceGate()).toThrow(ValidationError);
  });

  it("rejects invalid gate ids on push", () => {
    const stack = new ChoiceGateStack();
    expect(() => stack.pushChoiceGate("bad" as never)).toThrow(ValidationError);
  });
});

describe("functional stack helpers", () => {
  it("push/peek/pop over an array", () => {
    const stack: ReturnType<typeof id>[] = [];
    pushChoiceGate(stack, id(1));
    pushChoiceGate(stack, id(2));
    expect(peekChoiceGate(stack)).toBe(id(2));
    expect(popChoiceGate(stack)).toBe(id(2));
    expect(peekChoiceGate(stack)).toBe(id(1));
    expect(() => popChoiceGate([])).toThrow(ValidationError);
  });
});
