import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { PHASES_WITH_ENEMY } from "../src/types.js";

describe("enemy turn system (PR-A skeleton, default off)", () => {
  it("default config keeps the classic 4-phase flow", () => {
    const g = new OmniCardGame({ handSize: 0, deckSize: 10, deckSeed: 1, enemyAttackEveryTurns: 99 });
    g.startTurn();
    expect(g.currentPhase).toBe("DRAW");
    g.advancePhase();
    expect(g.currentPhase).toBe("MAIN");
    g.advancePhase();
    expect(g.currentPhase).toBe("BATTLE");
  });

  it("enemyTurnEnabled inserts ENEMY phase and enemy attacks there", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1,
      startingHp: 100, enemyAttackPower: 5, enemyAttackEveryTurns: 1,
      config: { enemyTurnEnabled: true, enemyActions: ["attack"], maxTurns: 0 }
    });
    g.startTurn();
    expect(g.currentPhase).toBe("DRAW");
    g.advancePhase(); // MAIN
    expect(g.currentPhase).toBe("MAIN");
    g.advancePhase(); // ENEMY -> enemy attacks here
    expect(g.currentPhase).toBe("ENEMY");
    expect(g.hp).toBe(95);
    g.advancePhase(); // BATTLE
    expect(g.currentPhase).toBe("BATTLE");
    g.advancePhase(); // END
    expect(g.currentPhase).toBe("END");
    expect(PHASES_WITH_ENEMY).toHaveLength(5);
  });

  it("timeline gates include ENEMY sequence when enabled", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, maxTurns: 0 }
    });
    g.startTurn();
    expect(g.eventLog.some((l) => l.includes("TIMELINE"))).toBe(false); // gates tracked in stack
    expect(g.peekChoice()?.gateId).toContain("GATE::TIMELINE::OMEGA::1::001");
  });
});
