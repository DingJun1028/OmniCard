import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DC01_CARDS, findDc01Card } from "../src/design-cards.js";

describe("DC01 cards in the game engine", () => {
  it("plays DC01-001 through MAIN phase and produces CARD_PLAY gates", () => {
    const game = new OmniCardGame({ startingMana: 4, maxMana: 4, startingHand: ["DC01-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    const played = game.playCard("DC01-001", [1, 2]);
    expect(played[0]).toBe("GATE::CARD_PLAY::DC01-001::1::001");
    expect(played[1]).toBe("GATE::CARD_PLAY::DC01-001::1::002");
    expect(game.currentMana).toBe(1); // startTurn +1 mana, 3 cost -> 4-3
  });

  it("every DC01 card is playable within its cost", () => {
    for (const card of DC01_CARDS) {
      const game = new OmniCardGame({ startingMana: card.cost, maxMana: card.cost, startingHand: [card.cardId], handSize: 0, deckSize: 1, deckSeed: 1 });
      game.startTurn();
      game.advancePhase();
      expect(() => game.playCard(card.cardId, [1])).not.toThrow();
      expect(findDc01Card(card.cardId)).toBe(card);
    }
  });
});
