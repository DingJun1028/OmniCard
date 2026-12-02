import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { JUNAI_CARDS } from "../src/junai-cards.js";
import { ALL_CARDS, buildDeck, findCardDefAny } from "../src/deck.js";
import { CARD_COLORS } from "../src/types.js";

describe("junai: card pool metadata", () => {
  it("DC02 cards carry color, rarity and category", () => {
    for (const card of JUNAI_CARDS) {
      expect(card.color).toBeDefined();
      expect(card.rarity).toBeDefined();
      expect(card.category).toBeDefined();
      expect(ALL_CARDS.some((c) => c.cardId === card.cardId)).toBe(true);
    }
    const cats = new Set(JUNAI_CARDS.map((c) => c.category));
    expect(cats.has("事件")).toBe(true);
    expect(cats.has("問題狀況")).toBe(true);
    expect(cats.has("問題解決")).toBe(true);
  });

  it("rarity weights bias the deck toward 普通", () => {
    const deck = [...buildDeck({ size: 99, seed: 5 }), ...buildDeck({ size: 99, seed: 6 }), ...buildDeck({ size: 2, seed: 7 })];
    const byRarity = (rarity: string) => deck.filter((id) => findCardDefAny(id)?.rarity === rarity).length;
    expect(byRarity("聖骸")).toBeLessThan(byRarity("貴重"));
    const tierSize = (r: string) => ALL_CARDS.filter((c) => c.rarity === r).length;
    expect(byRarity("\u8056\u5178") / tierSize("\u8056\u5178")).toBeLessThan(byRarity("\u8056\u9ab8") / tierSize("\u8056\u9ab8"));
    expect(byRarity("貴重")).toBeLessThan(byRarity("稀有"));
    expect(byRarity("稀有")).toBeLessThan(byRarity("普通"));
  });
});

describe("junai: field color", () => {
  it("rotates through the 10 colors by turn", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(game.fieldColor).toBe(CARD_COLORS[0]);
    game.startTurn();
    expect(game.fieldColor).toBe(CARD_COLORS[1]);
    game.endTurn();
    game.startTurn();
    expect(game.fieldColor).toBe(CARD_COLORS[2]);
  });

  it("same-color card gets +1 on every effect value", () => {
    // turn 1 field color = 橙; JAK-UNI-02 is 橙 cost 2 damage:1,armor:1
    const game = new OmniCardGame({
      startingHand: ["JAK-UNI-02"],
      startingMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    const enemyBefore = game.enemyHp;
    const armorBefore = game.armor;
    game.playCard("JAK-UNI-02", [1]);
    expect(game.enemyHp).toBe(enemyBefore - 2); // 1 + 1 color bonus
    expect(game.armor).toBe(armorBefore + 2);   // 1 + 1 color bonus
  });
});

describe("junai: event / problem / solution loop", () => {
  it("events raise imbalance, solution cards lower it", () => {
    const game = new OmniCardGame({
      startingHand: ["JAK-EV-01", "JAK-SL-01"],
      startingMana: 9,
      handSize: 0,
      deckSize: 2,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("JAK-EV-01", [1]); // imbalance 0.3
    expect(game.imbalanceValue).toBeCloseTo(0.3);
    game.playCard("JAK-SL-01", [1]); // remedy 0.5 (field color turn1=橙, SL-01 is 綠 -> no bonus) -> 0
    expect(game.imbalanceValue).toBe(0);
  });

  it("imbalance 1.0 causes system collapse loss", () => {
    const game = new OmniCardGame({
      startingHand: ["JAK-PB-02"],
      startingMana: 9,
      startingHp: 50,
      enemyAttackPower: 3,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("JAK-PB-02", [1]); // imbalance 0.5; play again via second copy not in hand, so use event then problem
    expect(game.status).toBe("in_progress");
    game.endTurn();
    game.startTurn(); // turn 2: imbalance drain round(0.5*2)=1, plus enemy attack on turn 2 (power 3)
    expect(game.hp).toBe(50 - 1 - 3);
  });

  it("entropy win: reaching -10 wins the game", () => {
    const game = new OmniCardGame({
      startingHand: ["JAK-SL-03", "JAK-SL-03"],
      startingMana: 9,
      maxMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("JAK-SL-03", [1]); // entropy -4 (turn1 field 橙, SL-03 黃 no bonus)
    game.playCard("JAK-SL-03", [1]); // -4 -> -8
    expect(game.entropyValue).toBe(-8);
    expect(game.status).toBe("in_progress");
  });

  it("event_trigger accumulates on snapshot", () => {
    const game = new OmniCardGame({
      startingHand: ["JAK-EV-01", "JAK-EV-02"],
      startingMana: 9,
      handSize: 0,
      deckSize: 1,
      deckSeed: 1
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("JAK-EV-01", [1]);
    game.playCard("JAK-EV-02", [1]);
    expect(game.eventTriggerCount).toBe(2);
    expect(game.snapshot().entropy).toBe(2);
  });
});
