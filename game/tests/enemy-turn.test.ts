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

describe("PR-B: enemy action table + spirit integration", () => {
  it("heal_self and buff_attack actions execute in ENEMY phase", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1,
      startingHp: 100, enemyHp: 10, enemyAttackPower: 5, enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: ["heal_self:3", "buff_attack:2", "attack"], maxTurns: 0 }
    });
    g.startTurn();
    g.advancePhase(); // MAIN
    g.advancePhase(); // ENEMY: heal +3 (10->13), buff attack +2 (5->7), no attack (everyTurns 99)
    expect(g.snapshot().enemyHp).toBe(13);
    expect(g.snapshot().enemyIntent).toBe(0); // turn 1, next turn 2 % 99 != 0
    expect(g.eventLog.some((l) => l.includes("增傷"))).toBe(true);
  });

  it("spirit flags enemyPhaseAhead in MAIN when enemy turns enabled", async () => {
    const { assessSituation, spiritGuide } = await import("../src/omni-spirit.js");
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, maxTurns: 0 }
    });
    g.startTurn();
    g.advancePhase(); // MAIN
    const s = assessSituation(g);
    expect(s.enemyPhaseAhead).toBe(true);
    expect(spiritGuide(g).some((h) => h.includes("ENEMY"))).toBe(true);
  });

  it("drain_mana:N steals player mana during ENEMY phase", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1, startingMana: 5, maxMana: 5,
      enemyAttackEveryTurns: 99,
      config: { enemyTurnEnabled: true, enemyActions: ["drain_mana:3"], maxTurns: 0 }
    });
    g.startTurn();
    expect(g.snapshot().mana).toBe(5);
    g.advancePhase(); // MAIN
    g.advancePhase(); // ENEMY: drain 3 mana
    expect(g.snapshot().mana).toBe(2);
  });

  it("shield:N gives the enemy armor that absorbs the next player attack", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 1, startingHp: 100,
      enemyAttackEveryTurns: 99, config: { enemyTurnEnabled: true, enemyActions: ["shield:4"], enemyHp: 50, maxTurns: 0 }
    });
    g.startTurn();
    g.advancePhase(); // MAIN
    g.advancePhase(); // ENEMY: shield +4
    expect(g.snapshot().enemyArmor).toBe(4);
    g.advancePhase(); // BATTLE
    g.attackEnemy(6);
    expect(g.snapshot().enemyArmor).toBe(0);
    expect(g.snapshot().enemyHp).toBe(48); // 6 - 4 shield = 2 damage
  });
});
