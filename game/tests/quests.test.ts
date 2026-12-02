import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { NEWBIE_QUESTS, STARTER_DECK } from "../src/quests.js";
import { ValidationError } from "../../src/index.js";

describe("quests: beginner quest grants starter deck", () => {
  it("completing NEWBIE-001 adds the starter deck to the collection", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(game.availableQuests()).toHaveLength(NEWBIE_QUESTS.length);
    const quest = game.completeQuest("NEWBIE-001");
    expect(quest.id).toBe("NEWBIE-001");
    const snap = game.snapshot();
    for (const cardId of STARTER_DECK) {
      expect(snap.collection).toContain(cardId);
    }
    expect(snap.currency).toBe(100);
    expect(snap.completedQuests).toEqual(["NEWBIE-001"]);
    expect(snap.questsAvailable).toBe(NEWBIE_QUESTS.length - 1);
  });

  it("cannot complete the same quest twice and rejects unknown quests", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    game.completeQuest("NEWBIE-001");
    expect(() => game.completeQuest("NEWBIE-001")).toThrow(ValidationError);
    expect(() => game.completeQuest("NOPE-999")).toThrow(ValidationError);
  });
});

describe("economy: currencies and guided clear rewards", () => {
  it("purchaseOmniCoins tops up 萬能幣 (purchased) and buyCard spends it", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    game.purchaseOmniCoins(200);
    expect(game.snapshot().currency).toBe(200);
    game.buyCard("OMNI-001");
    expect(game.snapshot().currency).toBe(150);
    expect(game.snapshot().collection).toContain("OMNI-001");
    expect(() => game.purchaseOmniCoins(-5)).toThrow(ValidationError);
  });

  it("completeLevel (guided clear) grants currency, shards and a new card", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    const before = game.snapshot().collection.length;
    game.completeLevel();
    const snap = game.snapshot();
    expect(snap.currency).toBe(100);
    expect(snap.shards).toBe(2);
    expect(snap.collection.length).toBe(before + 1);
  });

  it("synthesizeCard uses collected shards to craft a target card", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, shards: 3 });
    game.synthesizeCard("OMNI-001");
    expect(game.snapshot().collection).toContain("OMNI-001");
    expect(game.snapshot().shards).toBe(0);
  });
});
