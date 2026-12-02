import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DEFAULT_GAME_CONFIG, mergeGameConfig } from "../src/config.js";
import { RARITY_PRICE, RARITY_SHARD_COST, SHOP_SIZE, LEVEL_REWARD } from "../src/collection.js";

describe("config: single source of numeric parameters", () => {
  it("collection tables derive from DEFAULT_GAME_CONFIG", () => {
    expect(RARITY_PRICE).toEqual(DEFAULT_GAME_CONFIG.rarityPrice);
    expect(RARITY_SHARD_COST).toEqual(DEFAULT_GAME_CONFIG.rarityShardCost);
    expect(SHOP_SIZE).toBe(DEFAULT_GAME_CONFIG.shopSize);
    expect(LEVEL_REWARD).toEqual(DEFAULT_GAME_CONFIG.levelReward);
  });

  it("mergeGameConfig applies partial overrides including nested levelReward", () => {
    const merged = mergeGameConfig(DEFAULT_GAME_CONFIG, { embargoWinThreshold: 2, levelReward: { shards: 5 } });
    expect(merged.embargoWinThreshold).toBe(2);
    expect(merged.levelReward).toEqual({ currency: 100, shards: 5 });
    expect(merged.startingHp).toBe(30);
  });

  it("engine honors config overrides (embargo win threshold)", () => {
    const game = new OmniCardGame({
      handSize: 1,
      deckSize: 2,
      deckSeed: 3,
      collection: ["DC03-005"],
      startingMana: 2,
      enemyAttackEveryTurns: 99,
      config: { embargoWinThreshold: 2 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-005", [1]);
    expect(game.snapshot().status).toBe("won");
    expect(game.gameConfig.embargoWinThreshold).toBe(2);
  });

  it("engine uses config defaults when no override given", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(game.gameConfig).toEqual(DEFAULT_GAME_CONFIG);
  });
});
