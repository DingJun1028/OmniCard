import { describe, expect, it } from "vitest";
import { HERO_LORE, findHeroLore } from "../src/hero-lore.js";
import { HERO_GOD_CARDS } from "../src/hero-god-cards.js";
import { FACTIONS } from "../src/factions.js";

describe("hero lore (英雄史詩)", () => {
  it("covers every DC05 hero god card", () => {
    for (const card of HERO_GOD_CARDS) {
      const lore = findHeroLore(card.cardId);
      expect(lore, `missing lore for ${card.cardId}`).toBeDefined();
      expect(lore!.godName.length).toBeGreaterThan(0);
      expect(lore!.title.length).toBeGreaterThan(0);
      expect(lore!.lore.length).toBeGreaterThan(50);
    }
  });

  it("covers the hero god of every faction", () => {
    for (const faction of FACTIONS) {
      const lore = findHeroLore(faction.heroGodId);
      expect(lore, `faction ${faction.id} hero god ${faction.heroGodId} has no lore`).toBeDefined();
    }
  });

  it("has exactly ten unique entries", () => {
    expect(HERO_LORE).toHaveLength(10);
    expect(new Set(HERO_LORE.map((e) => e.cardId)).size).toBe(10);
  });
});
