import { describe, expect, it } from "vitest";
import { EVENT_TABLE, pickEvent } from "../src/events.js";
import { eventGateId } from "../src/gates.js";
import { OmniCardGame } from "../src/engine.js";
import { parseEffect } from "../src/effects.js";
import { validateChoiceGateId } from "../../src/index.js";

describe("event table", () => {
  it("every event effect parses into known tokens", () => {
    for (const event of EVENT_TABLE) {
      const tokens = parseEffect(event.effect);
      expect(tokens.length).toBeGreaterThan(0);
    }
  });

  it("pickEvent cycles through the table by tier", () => {
    expect(pickEvent(1).eventId).toBe("EVT-001");
    expect(pickEvent(2).eventId).toBe("EVT-002");
    expect(pickEvent(EVENT_TABLE.length + 1).eventId).toBe("EVT-001");
  });

  it("event gate ids use the EVENT category", () => {
    const id = eventGateId(2, 1);
    expect(id).toBe("GATE::EVENT::OMEGA::2::001");
    expect(validateChoiceGateId(id)).toEqual([]);
  });
});

function gameWithTriggers(count: number) {
  return new OmniCardGame({
    startingMana: 5,
    maxMana: 5,
    startingHand: Array.from({ length: count }, () => "DC03-009"),
    handSize: 0,
    deckSize: 4,
    deckSeed: 1,
    enemyAttackPower: 0
  });
}

describe("event firing in engine", () => {
  it("fires the tier-1 event gate on the next turn after 3 triggers", () => {
    const game = gameWithTriggers(3);
    game.startTurn();
    game.advancePhase();
    for (let i = 0; i < 3; i++) {
      game.playCard("DC03-009", [1]);
    }
    let snapshot = game.snapshot();
    expect(snapshot.activePath.some((id) => id.startsWith("GATE::EVENT::"))).toBe(false);

    game.startTurn();
    snapshot = game.snapshot();
    expect(snapshot.activePath).toContain("GATE::EVENT::OMEGA::2::001");
    expect(snapshot.armor).toBe(4);
    expect(game.eventLog.some((line) => line.includes("事件觸發"))).toBe(true);
    expect(game.eventLog.some((line) => line.includes("星環庇佑"))).toBe(true);
  });

  it("fires tier-2 (damage event) after 6 triggers", () => {
    const game = gameWithTriggers(6);
    game.startTurn();
    game.advancePhase();
    for (let i = 0; i < 3; i++) {
      game.playCard("DC03-009", [1]);
    }
    game.startTurn();
    game.advancePhase();
    for (let i = 0; i < 3; i++) {
      game.playCard("DC03-009", [1]);
    }
    game.startTurn();
    const snapshot = game.snapshot();
    expect(snapshot.activePath).toContain("GATE::EVENT::OMEGA::3::002");
    expect(snapshot.enemyHp).toBe(26);
    expect(game.eventLog.some((line) => line.includes("流星雨"))).toBe(true);
  });

  it("does not refire the same tier", () => {
    const game = gameWithTriggers(3);
    game.startTurn();
    game.advancePhase();
    for (let i = 0; i < 3; i++) {
      game.playCard("DC03-009", [1]);
    }
    game.startTurn();
    game.startTurn();
    const eventLogs = game.eventLog.filter((line) => line.startsWith("事件觸發 "));
    expect(eventLogs).toHaveLength(1);
  });
});
