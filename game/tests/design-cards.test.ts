import { describe, expect, it } from "vitest";

import { DC01_CARDS, findDc01Card } from "../src/design-cards.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { detectChoiceCycle, validateChoiceTree } from "../../src/index.js";

describe("DC01 design cards", () => {
  it("every DC01 card builds a valid, cycle-free choice tree", () => {
    for (const card of DC01_CARDS) {
      const tree = buildCardChoiceTree(card, 1);
      const gates = tree.map((node) => node.gate);
      expect(validateChoiceTree(gates)).toEqual([]);
      expect(detectChoiceCycle(gates)).toBeNull();
    }
  });

  it("findDc01Card normalizes case and whitespace", () => {
    expect(findDc01Card(" dc01-001 ")?.name).toBe("迅捷神使·荷米斯");
    expect(findDc01Card("DC01-999")).toBeUndefined();
  });
});
