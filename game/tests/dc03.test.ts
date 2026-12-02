import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DC03_CARDS } from "../src/omnicanon-cards.js";
import { ALL_CARDS, buildDeck, findCardDefAny } from "../src/deck.js";
import { buildCardChoiceTree } from "../src/choice-tree.js";
import { CARD_COLORS } from "../src/types.js";
import { detectChoiceCycle, validateChoiceTree } from "../../src/index.js";

function newGameWith(cardId: string, mana: number): OmniCardGame {
  return new OmniCardGame({
    startingMana: mana,
    handSize: 1,
    deckSize: 2,
    deckSeed: 3,
    collection: [cardId],
    enemyAttackEveryTurns: 99,
    enemyHp: 30
  });
}

describe("dc03: card pool metadata", () => {
  it("DC03 cards carry color, rarity, category and are registered in ALL_CARDS", () => {
    expect(DC03_CARDS).toHaveLength(12);
    for (const card of DC03_CARDS) {
      expect(card.rarity).toBe("聖典");
    }
    for (const card of DC03_CARDS) {
      expect(card.color).toBeDefined();
      expect(card.rarity).toBeDefined();
      expect(card.category).toBeDefined();
      expect(ALL_CARDS.some((c) => c.cardId === card.cardId)).toBe(true);
    }
  });

  it("covers all 10 field colors", () => {
    const colors = new Set(DC03_CARDS.map((c) => c.color));
    for (const color of CARD_COLORS) {
      expect(colors.has(color)).toBe(true);
    }
  });

  it("rarity weights: 聖典 is the rarest tier", () => {
    const deck = [...buildDeck({ size: 99, seed: 11 }), ...buildDeck({ size: 99, seed: 12 })];
    const byRarity = (r: string) => deck.filter((id) => findCardDefAny(id)?.rarity === r).length;
    expect(byRarity("聖典")).toBeLessThan(byRarity("普通"));
    expect(byRarity("聖典")).toBeGreaterThan(0);
  });
});

describe("dc03: choice trees", () => {
  it("every DC03 card builds a valid acyclic choice tree", () => {
    for (const card of DC03_CARDS) {
      const nodes = buildCardChoiceTree(card, 1);
      const tree = nodes.map((n) => n.gate);
      expect(validateChoiceTree(tree)).toEqual([]);
      expect(detectChoiceCycle(tree)).toBeNull();
    }
  });
});

describe("dc03: engine playability", () => {
  it("every DC03 card is playable within its cost and produces CARD_PLAY gates", () => {
    for (const card of DC03_CARDS) {
      const game = newGameWith(card.cardId, Math.max(card.cost, 1));
      game.startTurn();
      game.advancePhase();
      const played = game.playCard(card.cardId, [1]);
      expect(played.length).toBeGreaterThan(0);
      expect(played[0]).toContain(`GATE::CARD_PLAY::${card.cardId}::`);
    }
  });

  it("DC03-009 lockout path accumulates embargo and checks the win threshold", () => {
    const game = newGameWith("DC03-009", 10);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-009", [1]);
    const snap = game.snapshot();
    expect(snap.enemyEmbargoed).toBe(3);
    expect(snap.status).not.toBe("lost");
  });

  it("DC03-010 evolution burst deals damage, lowers entropy and self-damages", () => {
    const game = newGameWith("DC03-010", 8);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-010", [1]);
    const snap = game.snapshot();
    expect(snap.enemyHp).toBe(24);
    expect(snap.entropy).toBe(-4);
    expect(snap.hp).toBe(29);
  });
});
