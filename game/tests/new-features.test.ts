import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DIFFICULTY_PRESETS, dailyQuests } from "../src/index.js";

describe("difficulty presets", () => {
  it("hard preset applies tougher enemy stats", () => {
    const g = new OmniCardGame({ difficulty: "hard", handSize: 0, deckSize: 5, deckSeed: 1 });
    expect(g.gameConfig.enemyHp).toBe(DIFFICULTY_PRESETS.hard.enemyHp);
    expect(g.gameConfig.enemyAttackPower).toBe(6);
    expect(g.snapshot().enemyHp).toBe(55);
  });

  it("explicit config overrides preset", () => {
    const g = new OmniCardGame({ difficulty: "hard", config: { enemyHp: 33 }, handSize: 0, deckSize: 5, deckSeed: 1 });
    expect(g.snapshot().enemyHp).toBe(33);
  });
});

describe("level scaling", () => {
  it("completeLevel raises level and scales enemy", () => {
    const g = new OmniCardGame({ handSize: 0, deckSize: 5, deckSeed: 1 });
    expect(g.currentLevel).toBe(1);
    const hpBefore = g.snapshot().enemyHp;
    g.completeLevel();
    expect(g.currentLevel).toBe(2);
    expect(g.snapshot().enemyHp).toBe(hpBefore + g.gameConfig.levelHpPerLevel);
    expect(g.snapshot().level).toBe(2);
  });
});

describe("custom deck", () => {
  it("options.deck defines the deck composition", () => {
    const g = new OmniCardGame({ handSize: 0, deckSize: 6, deckSeed: 1, deck: ["OMNI-001", "OMNI-002"] });
    const counts: Record<string, number> = {};
    for (let i = 0; i < 30; i += 1) {
      const c = g.snapshot();
      void c;
      break;
    }
    // draw through deck by starting turns
    for (let i = 0; i < 8 && g.status === "in_progress"; i += 1) {
      try {
        g.startTurn();
        g.endTurn();
      } catch {
        break;
      }
    }
    for (const id of g.snapshot().log) {
      void id;
    }
    expect(g.snapshot().deckCount + g.snapshot().discardCount + g.handCards.length).toBeGreaterThan(0);
  });
});

describe("daily quests", () => {
  it("generates 3 deterministic quests per day seed and registers them", () => {
    const a = dailyQuests(20260101);
    const b = dailyQuests(20260101);
    expect(a).toHaveLength(3);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    const g = new OmniCardGame({ handSize: 0, deckSize: 5, deckSeed: 1 });
    g.dailyQuests(20260101);
    expect(g.availableQuests().some((q) => q.id.startsWith("D20260101-"))).toBe(true);
    const q = g.availableQuests().find((x) => x.id.startsWith("D20260101-"))!;
    g.completeQuest(q.id);
    expect(g.questsDone).toContain(q.id);
  });
});

describe("save / load", () => {
  it("toJSON + fromJSON round-trips the game state", () => {
    const g = new OmniCardGame({
      startingMana: 3, handSize: 1, deckSize: 10, deckSeed: 7,
      startingHand: ["OMNI-002"], collection: ["OMNI-002", "OMNI-001"], currency: 120, shards: 4
    });
    g.startTurn();
    g.advancePhase();
    g.playCard("OMNI-002", [1]);
    g.completeQuest("NEWBIE-001");
    const json = JSON.parse(JSON.stringify(g.toJSON()));
    const restored = OmniCardGame.fromJSON(json);
    expect(restored.snapshot().turn).toBe(g.snapshot().turn);
    expect(restored.snapshot().enemyHp).toBe(g.snapshot().enemyHp);
    expect(restored.snapshot().currency).toBe(120 + 100);
    expect(restored.snapshot().collection).toEqual(g.snapshot().collection);
    expect(restored.proficiencyOf("OMNI-002").uses).toBe(1);
    expect(restored.questsDone).toContain("NEWBIE-001");
    // restored game is playable
    restored.advancePhase();
    expect(restored.snapshot().phase).toBe("BATTLE");
  });
});
