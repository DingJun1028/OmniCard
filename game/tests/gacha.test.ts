import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS, findCardDefAny } from "../src/deck.js";
import { cardPower, pullRarity, RARITY_ORDER } from "../src/gacha.js";
import { DEFAULT_GAME_CONFIG } from "../src/config.js";
import { ValidationError } from "../../src/index.js";

describe("gacha: pull mechanism shares rarity weights with the deck", () => {
  it("spends gachaCostPerPull per pull and returns valid cards", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 9, currency: 1000 });
    const pulled = game.gachaPull(1); // one pull = 10 cards
    expect(pulled).toHaveLength(DEFAULT_GAME_CONFIG.gachaCardsPerPull);
    for (const id of pulled) {
      expect(ALL_CARDS.map((c) => c.cardId)).toContain(id);
      expect(game.snapshot().collection).toContain(id);
    }
    expect(game.snapshot().currency).toBe(1000 - DEFAULT_GAME_CONFIG.gachaCostPerPull);
    const ten = game.gachaPull(1);
    expect(ten).toHaveLength(10);
  });

  it("rejects invalid counts and insufficient currency", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 9, currency: 50 });
    expect(() => game.gachaPull(0)).toThrow(ValidationError);
    expect(() => game.gachaPull(1)).toThrow(ValidationError);
  });

  it("pull rates per card follow the shared rarityWeight ordering", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 77, currency: 1_000_000 });
    const pulled = game.gachaPull(80); // 80 pulls x 10 cards
    expect(pulled).toHaveLength(800);
    const tierSize = (r: string) => ALL_CARDS.filter((c) => (c.rarity ?? "普通") === r).length;
    const count = (r: string) => pulled.filter((id) => (findCardDefAny(id)?.rarity ?? "普通") === r).length;
    for (let i = 1; i < RARITY_ORDER.length; i += 1) {
      const a = RARITY_ORDER[i - 1]!;
      const b = RARITY_ORDER[i]!;
      if (tierSize(a) === 0 || tierSize(b) === 0) continue; // empty tier (e.g. no 聖杯 cards yet)
      expect(count(a)).toBeGreaterThan(count(b));
    }
  });

  it("pullRarity only returns configured tiers", () => {
    let x = 12345;
    const rng = () => {
      x = (x * 1664525 + 1013904223) >>> 0;
      return x / 4294967296;
    };
    for (let i = 0; i < 100; i += 1) {
      expect(RARITY_ORDER).toContain(pullRarity(rng, DEFAULT_GAME_CONFIG));
    }
  });
});

describe("gacha pity: every 10-pull guarantees at least one 稀有+ card", () => {
  it("never returns a 10-pull without a card at or above the pity rarity", () => {
    const pityIndex = RARITY_ORDER.indexOf(DEFAULT_GAME_CONFIG.gachaPityRarity);
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 31, currency: 1_000_000 });
    for (let p = 0; p < 30; p += 1) {
      const batch = game.gachaPull(1);
      expect(batch).toHaveLength(10);
      const best = Math.max(...batch.map((id) => RARITY_ORDER.indexOf((findCardDefAny(id)?.rarity ?? "普通") as never)));
      expect(best).toBeGreaterThanOrEqual(pityIndex);
    }
  });
});

describe("rarity is proportional to card strength", () => {
  it("average card power strictly increases with rarity tier", () => {
    const avgPower = (r: string) => {
      const cards = ALL_CARDS.filter((c) => (c.rarity ?? "普通") === r);
      return cards.reduce((sum, c) => sum + cardPower(c), 0) / cards.length;
    };
    for (let i = 1; i < RARITY_ORDER.length; i += 1) {
      const a = ALL_CARDS.filter((c) => (c.rarity ?? "普通") === RARITY_ORDER[i - 1]!);
      const b = ALL_CARDS.filter((c) => (c.rarity ?? "普通") === RARITY_ORDER[i]!);
      if (a.length === 0 || b.length === 0) continue;
      expect(avgPower(RARITY_ORDER[i - 1]!)).toBeLessThan(avgPower(RARITY_ORDER[i]!));
    }
  });
});
