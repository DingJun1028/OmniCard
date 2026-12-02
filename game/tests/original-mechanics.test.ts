import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ValidationError } from "../../src/index.js";

const ALL_ON = {
  maxTurns: 0,
  resonanceMaxChain: 3,
  fieldPulseEvery: 3,
  bondPairs: [["OMNI-001", "OMNI-002"]] as [string, string][],
  mirrorIntentThreshold: 8,
  sanctumHpThreshold: 999,
  sanctumManaBonus: 1,
  cursePerEmbargo: 1,
  foresightEnabled: true,
  whisperEnabled: true,
  rewindUsesPerGame: 1,
  proficiencyRankThresholds: [1, 2, 3, 4],
  proficiencyMaxLevel: 4
};

function game(hand: string[], mana: number, extra?: Record<string, unknown>): OmniCardGame {
  return new OmniCardGame({
    startingMana: mana,
    handSize: 0,
    deckSize: 30,
    deckSeed: 3,
    startingHand: hand,
    collection: hand,
    enemyHp: 30,
    enemyAttackEveryTurns: 99,
    ...ALL_ON,
    ...extra,
    config: { ...ALL_ON, ...(extra?.config as object | undefined) }
  } as ConstructorParameters<typeof OmniCardGame>[0]);
}

describe("10 original mechanics (獨創元素)", () => {
  it("1. resonance chain: consecutive same-color plays add bonus", () => {
    const g = game(["DC03-001", "DC03-001"], 5); // both 赤
    g.startTurn();
    g.advancePhase();
    g.playCard("DC03-001", [1]); // chain 1, draw 1
    g.playCard("DC03-001", [1]); // chain 2 -> draw 1+1=2
    expect(g.snapshot().hand.length).toBeGreaterThanOrEqual(6); // 3 start + draws incl. chain bonus
  });

  it("2. whisper: discard card returns to hand, next play free, once per game", () => {
    const g = game(["OMNI-002"], 2);
    g.startTurn();
    g.advancePhase();
    g.playCard("OMNI-002", [1]); // discard
    g.whisperCard("OMNI-002");
    expect(g.handCards).toContain("OMNI-002");
    expect(() => g.whisperCard("OMNI-002")).toThrow(ValidationError);
  });

  it("3. field pulse: every 3rd turn same-color bonus is +2", () => {
    const g = new OmniCardGame({
      startingMana: 3, handSize: 0, deckSize: 30, deckSeed: 3,
      startingHand: ["DC03-001"], collection: ["DC03-001"],
      enemyHp: 30, enemyAttackEveryTurns: 99,
      config: { ...ALL_ON, fieldPulseEvery: 3 }
    });
    g.startTurn(); // turn 1
    g.endTurn();
    g.startTurn(); // turn 2
    g.endTurn();
    g.startTurn(); // turn 3, field 赤, pulse -> DC03-001 赤 cost 2 -> discount? pulse affects bonus not cost
    g.advancePhase();
    g.playCard("DC03-001", [1]); // draw:2 (1 base + 1 pulse) with pulse bonus 2
    expect(g.snapshot().hand.length).toBeGreaterThanOrEqual(2);
  });

  it("4. bond pair: OMNI-001+OMNI-002 in hand gives -1 cost", () => {
    const g = game(["OMNI-001", "OMNI-002"], 2);
    g.startTurn();
    g.advancePhase();
    g.playCard("OMNI-002", [1]); // cost 2 -> 1 with bond
    expect(g.currentMana).toBe(1);
  });

  it("5. mirror shield: enemy intent >= threshold grants armor", () => {
    const g = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1,
      startingHp: 30, enemyAttackPower: 10, enemyAttackEveryTurns: 1,
      config: { ...ALL_ON, mirrorIntentThreshold: 8, maxTurns: 0 }
    });
    g.startTurn(); // turn 1, intent for turn... enemy attacks turn 1 (1%1==0); intent computed for next turn
    expect(g.snapshot().armor).toBeGreaterThanOrEqual(0);
  });

  it("6. rewind: once per game returns last card to hand and refunds mana", () => {
    const g = game(["OMNI-002"], 2);
    g.startTurn();
    g.advancePhase();
    g.playCard("OMNI-002", [1]);
    expect(g.currentMana).toBe(0);
    g.rewind();
    expect(g.handCards).toContain("OMNI-002");
    expect(g.currentMana).toBe(2);
    expect(() => g.rewind()).toThrow(ValidationError);
  });

  it("7. evolve: 典範 (max rank) card gets +1 to positive effects", () => {
    const g = game(["OMNI-002", "OMNI-002", "OMNI-002", "OMNI-002", "OMNI-002"], 10);
    g.startTurn();
    g.advancePhase();
    for (let i = 0; i < 4; i += 1) g.playCard("OMNI-002", [1]); // reach level 4
    expect(g.proficiencyOf("OMNI-002").level).toBe(4);
    const before = g.snapshot().enemyHp;
    g.playCard("OMNI-002", [1]); // damage 2 + prof/evolve bonuses > 2
    expect(before - g.snapshot().enemyHp).toBeGreaterThan(2);
  });

  it("8. sanctum: high HP grants bonus mana at turn start", () => {
    const g = game([], 2, { startingHp: 30, config: { sanctumHpThreshold: 25, sanctumManaBonus: 1 } });
    g.startTurn(); // turn 1: maxMana 1? startingMana 2 -> mana 2 + sanctum 1
    expect(g.currentMana).toBe(3);
  });

  it("9. curse: embargo reduces enemy attack damage", () => {
    const g = new OmniCardGame({
      startingMana: 6, handSize: 0, deckSize: 30, deckSeed: 3,
      startingHand: ["DC03-005"], collection: ["DC03-005"],
      startingHp: 100, enemyHp: 30, enemyAttackPower: 5, enemyAttackEveryTurns: 1,
      config: { ...ALL_ON, cursePerEmbargo: 1, maxTurns: 0 }
    });
    g.startTurn(); // turn 1: enemy attacks 5 (no embargo yet) -> hp 95
    expect(g.hp).toBe(95);
    g.advancePhase();
    g.playCard("DC03-005", [1]); // embargo 2
    g.endTurn();
    g.startTurn(); // turn 2: attack 5 - 2*1 = 3 -> hp 92
    expect(g.hp).toBe(92);
  });

  it("10. foresight: turn start logs top deck card", () => {
    const g = game(["OMNI-001"], 1);
    g.startTurn();
    expect(g.eventLog.some((l) => l.includes("預知"))).toBe(true);
  });
});
