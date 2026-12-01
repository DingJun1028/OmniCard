import { describe, expect, it } from "vitest";
import { OmniCardGame } from "../src/engine.js";
import { ValidationError, validateChoiceGateId } from "../../src/index.js";

describe("OmniCardGame", () => {
  it("walks turn phases through the gate stack", () => {
    const game = new OmniCardGame({ startingMana: 0 });
    const draw = game.startTurn();
    expect(draw).toBe("GATE::TIMELINE::OMEGA::1::001");
    expect(game.currentTurn).toBe(1);
    expect(game.currentPhase).toBe("DRAW");
    expect(game.peekChoice()?.gateId).toBe(draw);

    expect(game.advancePhase()).toBe("GATE::TIMELINE::OMEGA::1::002");
    expect(game.currentPhase).toBe("MAIN");
    expect(game.currentMana).toBe(1);
  });

  it("plays a card choice path during MAIN and tracks it on the stack", () => {
    const game = new OmniCardGame({ startingMana: 4, maxMana: 4, startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    const played = game.playCard("OMNI-001", [1, 2]);
    expect(played).toEqual([
      "GATE::CARD_PLAY::OMNI-001::1::001",
      "GATE::CARD_PLAY::OMNI-001::1::002"
    ]);
    for (const id of played) {
      expect(validateChoiceGateId(id)).toEqual([]);
    }
    expect(game.peekChoice()?.gateId).toBe("GATE::CARD_PLAY::OMNI-001::1::002");
    expect(game.resolveTopChoice()?.gateId).toBe("GATE::CARD_PLAY::OMNI-001::1::002");
    expect(game.currentMana).toBe(3);
    const snapshot = game.snapshot();
    expect(snapshot.turn).toBe(1);
    expect(snapshot.phase).toBe("MAIN");
    expect(snapshot.playedGateIds).toEqual(played);
  });

  it("rejects playing outside MAIN phase", () => {
    const game = new OmniCardGame({ startingMana: 5, startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    expect(() => game.playCard("OMNI-001", [1])).toThrow(ValidationError);
  });

  it("rejects playing without enough mana", () => {
    const game = new OmniCardGame({ startingMana: 1, startingHand: ["OMNI-003"], handSize: 0, deckSize: 1, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    expect(() => game.playCard("OMNI-003", [1])).toThrow(ValidationError);
  });

  it("rejects disconnected or unknown choice paths", () => {
    const game = new OmniCardGame({ startingMana: 9, maxMana: 9, startingHand: ["OMNI-002", "OMNI-002"], handSize: 0, deckSize: 2, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    expect(() => game.playCard("OMNI-001", [2])).toThrow(ValidationError);
    expect(() => game.playCard("OMNI-001", [1, 9])).toThrow(ValidationError);
    expect(() => game.playCard("OMNI-001", [3, 1])).toThrow(ValidationError);
  });

  it("scopes card gates to the current turn", () => {
    const game = new OmniCardGame({ startingMana: 9, maxMana: 9, startingHand: ["OMNI-002", "OMNI-002"], handSize: 0, deckSize: 2, deckSeed: 1 });
    game.startTurn();
    game.advancePhase();
    game.playCard("OMNI-002", [1]);
    game.advancePhase();
    game.advancePhase();
    game.startTurn();
    game.advancePhase();
    const played = game.playCard("OMNI-002", [1, 2]);
    expect(played[0]).toBe("GATE::CARD_PLAY::OMNI-002::2::001");
  });
});
