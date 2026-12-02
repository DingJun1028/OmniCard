import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { buildExpeditions, expeditionRequiredRank } from "../src/expedition.js";
import { ValidationError } from "../../src/index.js";

function newGame(): OmniCardGame {
  return new OmniCardGame({
    startingMana: 10,
    handSize: 0,
    deckSize: 40,
    deckSeed: 3,
    collection: ["OMNI-001"],
    enemyAttackEveryTurns: 99,
    config: { proficiencyRankThresholds: [1, 2, 3, 4], proficiencyMaxLevel: 4, proficiencyBonusPerLevel: 1 }
  });
}

async function playToMaxRank(game: OmniCardGame, cardId: string, times: number): Promise<void> {
  for (let i = 0; i < times; i += 1) {
    game.startTurn();
    game.advancePhase();
    game.playCard(cardId, [1]);
    game.endTurn();
  }
}

describe("expedition: required rank is the maximum", () => {
  it("expeditions are tiered: EXP-01/02 mid ranks, EXP-03 at max (典範)", () => {
    const game = newGame();
    const defs = game.availableExpeditions();
    const byId = Object.fromEntries(defs.map((d) => [d.id, d]));
    expect(byId["EXP-01"]!.requiredRank).toBe(1);
    expect(byId["EXP-02"]!.requiredRank).toBe(3);
    expect(byId["EXP-03"]!.requiredRank).toBe(game.gameConfig.proficiencyMaxLevel);
    expect(expeditionRequiredRank(game.gameConfig)).toBe(game.gameConfig.proficiencyMaxLevel);
  });
});

describe("expedition: gating and rewards", () => {
  it("rejects expedition when card is not at max rank", () => {
    const game = newGame();
    expect(() => game.startExpedition("EXP-03", "OMNI-001")).toThrow(ValidationError);
    expect(game.expedition).toBeNull();
  });

  it("rejects unowned or unknown cards", () => {
    const game = newGame();
    expect(() => game.startExpedition("EXP-01", "DC03-001")).toThrow(ValidationError);
    expect(() => game.startExpedition("EXP-99", "OMNI-001")).toThrow(ValidationError);
  });

  it("completes after the configured turns and grants rewards; repeatable for replayability", async () => {
    const game = newGame();
    await playToMaxRank(game, "OMNI-001", 4);
    expect(game.proficiencyOf("OMNI-001").level).toBe(4);
    const before = game.snapshot().currency;
    const def = game.startExpedition("EXP-02", "OMNI-001");
    expect(def.id).toBe("EXP-02");
    expect(game.expedition).toEqual({ id: "EXP-02", cardId: "OMNI-001", turnsLeft: 2 });
    game.endTurn();
    expect(game.expedition).toEqual({ id: "EXP-02", cardId: "OMNI-001", turnsLeft: 1 });
    game.startTurn();
    game.endTurn();
    expect(game.expedition).toBeNull();
    expect(game.snapshot().currency).toBe(before + 300);
    expect(game.snapshot().shards).toBe(4);
    // repeatable: start again
    game.startExpedition("EXP-02", "OMNI-001");
    expect(game.expedition?.id).toBe("EXP-02");
  });

  it("EXP-03 can grant a reward card", async () => {
    const game = newGame();
    await playToMaxRank(game, "OMNI-001", 4);
    game.startExpedition("EXP-03", "OMNI-001");
    game.endTurn();
    game.startTurn();
    game.endTurn();
    game.startTurn();
    game.endTurn();
    expect(game.snapshot().collection).toContain("DC03-009");
  });

  it("EXP-04 is the ultimate expedition: max rank, 5 turns, grants DC03-010", async () => {
    const game = newGame();
    const defs = game.availableExpeditions();
    const exp04 = defs.find((d) => d.id === "EXP-04");
    expect(exp04).toBeDefined();
    expect(exp04!.requiredRank).toBe(game.gameConfig.proficiencyMaxLevel);
    expect(exp04!.turns).toBe(5);
    expect(exp04!.reward).toEqual({ currency: 800, shards: 12, card: "DC03-010" });

    await playToMaxRank(game, "OMNI-001", 4);
    const before = game.snapshot().currency;
    game.startExpedition("EXP-04", "OMNI-001");
    expect(game.expedition).toEqual({ id: "EXP-04", cardId: "OMNI-001", turnsLeft: 5 });
    for (let t = 0; t < 5; t += 1) {
      game.endTurn();
      if (t < 4) game.startTurn();
    }
    expect(game.expedition).toBeNull();
    expect(game.snapshot().currency).toBe(before + 800);
    expect(game.snapshot().shards).toBe(12);
    expect(game.snapshot().collection).toContain("DC03-010");
    expect(game.snapshot().badges).toContain("ACH-EXP-04");
  });
});

describe("EXP-05 hero god trial (主神試煉)", () => {
  it("rewards the chosen faction's hero god card", async () => {
    const game = newGame();
    game.chooseFaction("紫");
    const def = game.availableExpeditions().find((d) => d.id === "EXP-05");
    expect(def).toBeDefined();
    expect(def!.turns).toBe(7);
    expect(def!.requiredRank).toBe(game.gameConfig.proficiencyMaxLevel);
    await playToMaxRank(game, "OMNI-001", 4);
    game.startExpedition("EXP-05", "OMNI-001");
    for (let t = 0; t < 7; t += 1) {
      game.endTurn();
      if (t < 6) game.startTurn();
    }
    expect(game.snapshot().collection).toContain("DC05-007"); // 紫 -> 魅魔
    expect(game.snapshot().currency).toBeGreaterThanOrEqual(1200);
  });

  it("falls back to DC05-001 when no faction chosen", async () => {
    const game = newGame();
    await playToMaxRank(game, "OMNI-001", 4);
    game.startExpedition("EXP-05", "OMNI-001");
    for (let t = 0; t < 7; t += 1) {
      game.endTurn();
      if (t < 6) game.startTurn();
    }
    expect(game.snapshot().collection).toContain("DC05-001");
  });
});
