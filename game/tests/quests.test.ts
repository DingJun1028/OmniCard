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

describe("daily quests: condition tracking and auto-completion", () => {
  it("picks 3 seeded quests and exposes progress", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    const quests = game.dailyQuests(42);
    expect(quests).toHaveLength(3);
    for (const q of quests) {
      expect(q.condition).toBeDefined();
      const progress = game.questProgress(q.id);
      expect(progress).not.toBeNull();
      expect(progress!.current).toBe(0);
      expect(progress!.target).toBe(q.condition!.target);
      expect(progress!.completed).toBe(false);
    }
    expect(game.questProgress("NEWBIE-001")).toBeNull();
    expect(game.questProgress("NOPE")).toBeNull();
  });

  it("auto-completes a daily quest when its condition threshold is reached", () => {
    const game = new OmniCardGame({
      handSize: 5,
      deckSize: 40,
      deckSeed: 7,
      startingMana: 10,
      maxMana: 10,
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 100, enemyAttackPower: 0 }
    });
    let playQuest;
    for (let seed = 1; seed <= 30 && playQuest === undefined; seed += 1) {
      playQuest = game.dailyQuests(seed).find((q) => q.condition?.kind === "play");
    }
    if (playQuest === undefined) throw new Error("no seed in 1..30 includes a play quest");
    let played = 0;
    for (let turn = 0; turn < 8 && played < 5 && game.status === "in_progress"; turn += 1) {
      game.startTurn();
      game.advancePhase();
      for (const card of [...game.snapshot().hand]) {
        if (played >= 5) break;
        try {
          game.playCard(card, [1]);
          played += 1;
        } catch {
          // not enough mana this turn; try next card
        }
      }
      game.endTurn();
    }
    expect(played).toBe(5);
    const progress = game.questProgress(playQuest.id);
    expect(progress!.completed).toBe(true);
    expect(game.snapshot().completedQuests).toContain(playQuest.id);
  });

  it("tracks damage progress and persists questStats in save/load", () => {
    const game = new OmniCardGame({
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      config: { enemyHp: 100, enemyAttackPower: 0, startingHp: 99 }
    });
    let dmgQuest;
    for (let seed = 1; seed <= 30 && dmgQuest === undefined; seed += 1) {
      dmgQuest = game.dailyQuests(seed).find((q) => q.condition?.kind === "damage");
    }
    if (dmgQuest === undefined) throw new Error("no seed in 1..30 includes a damage quest");
    game.attackEnemy(7);
    expect(game.questProgress(dmgQuest!.id)!.current).toBe(7);
    const json = JSON.parse(JSON.stringify(game.toJSON()));
    const restored = OmniCardGame.fromJSON(json);
    expect(restored.toJSON().questStats).toEqual(game.toJSON().questStats);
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

describe("daily quests: upgrade condition", () => {
  it("tracks relic upgrades and auto-completes an upgrade quest", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 5000 });
    // find a seed whose daily quests include the upgrade quest
    let quest;
    for (let seed = 1; seed <= 30 && quest === undefined; seed += 1) {
      quest = game.dailyQuests(seed).find((q) => q.condition?.kind === "upgrade");
    }
    if (quest === undefined) throw new Error("no seed in 1..30 has an upgrade quest");
    game.equipRelic("RELIC-W1");
    expect(game.questProgress(quest.id)!.current).toBe(0);
    game.upgradeRelic("weapon");
    expect(game.questProgress(quest.id)!.current).toBe(1);
    game.upgradeRelic("weapon");
    const p = game.questProgress(quest.id)!;
    expect(p.current).toBe(2);
    expect(p.completed).toBe(true);
    expect(game.snapshot().completedQuests).toContain(quest.id);
  });
});

describe("daily quests: gacha condition", () => {
  it("counts 10-pulls and auto-completes a gacha quest", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, currency: 1000 });
    let quest;
    for (let seed = 1; seed <= 40 && quest === undefined; seed += 1) {
      quest = game.dailyQuests(seed).find((q) => q.condition?.kind === "gacha");
    }
    if (quest === undefined) throw new Error("no seed in 1..40 has a gacha quest");
    expect(game.questProgress(quest.id)!.current).toBe(0);
    game.gachaPull(1);
    const p = game.questProgress(quest.id)!;
    expect(p.current).toBe(1);
    expect(p.completed).toBe(true);
    expect(game.snapshot().completedQuests).toContain(quest.id);
  });
});
