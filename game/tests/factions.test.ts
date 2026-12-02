import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { FACTIONS, findFaction, factionOfColor, assertFactionCoverage } from "../src/factions.js";
import { CARD_COLORS } from "../src/types.js";
import { spiritPersona, spiritGuide, assessSituation } from "../src/omni-spirit.js";
import { findCardDefAny } from "../src/deck.js";
import { ValidationError } from "../../src/index.js";

describe("ten factions (十大陣營)", () => {
  it("covers all 10 element colors, each mapped to a hero god", () => {
    expect(FACTIONS).toHaveLength(10);
    assertFactionCoverage();
    expect(new Set(FACTIONS.map((f) => f.color)).size).toBe(CARD_COLORS.length);
    for (const f of FACTIONS) {
      const god = findCardDefAny(f.heroGodId);
      expect(god).toBeDefined();
      expect(god!.rarity).toBe("聖典");
    }
    expect(findFaction("赤")?.id).toBe("FANG-RED");
    expect(findFaction("fang-black")?.heroGodId).toBe("DC05-008");
    expect(factionOfColor("靛")?.heroGodId).toBe("DC05-010");
  });

  it("chooseFaction locks once and grants field-color bonus damage", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30, achievementDamageBonus: 0 }
    });
    const f = game.chooseFaction("黑");
    expect(f.id).toBe("FANG-BLACK");
    expect(game.factionInfo?.id).toBe("FANG-BLACK");
    expect(() => game.chooseFaction("赤")).toThrow(ValidationError);
    expect(() => game.chooseFaction("nope")).toThrow(ValidationError);
    game.startTurn();
    const fc1 = game.snapshot().fieldColor;
    game.attackEnemy(1);
    expect(game.snapshot().enemyHp).toBe(50 - 1 - (fc1 === "黑" ? 1 : 0));
    const black = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30, achievementDamageBonus: 0 }
    });
    black.chooseFaction("黑");
    black.startTurn();
    const fc = black.snapshot().fieldColor;
    const before = black.snapshot().enemyHp;
    black.attackEnemy(1);
    expect(black.snapshot().enemyHp).toBe(before - 1 - (fc === "黑" ? 1 : 0));
    // force a matching field: pick faction of current field color instead
    const g3 = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30, achievementDamageBonus: 0 }
    });
    g3.startTurn();
    const fc3 = g3.snapshot().fieldColor;
    g3.chooseFaction(fc3);
    const before3 = g3.snapshot().enemyHp;
    g3.attackEnemy(1);
    expect(g3.snapshot().enemyHp).toBe(before3 - 2); // same-color field => +1
  });

  it("spirit becomes the faction hero god and guides in persona", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(spiritPersona(game)).toBeNull();
    expect(assessSituation(game).loadoutHints.some((h) => h.includes("chooseFaction"))).toBe(true);
    game.chooseFaction("紫");
    const p = spiritPersona(game);
    expect(p?.factionId).toBe("FANG-PURPLE");
    expect(p?.godId).toBe("DC05-007");
    expect(p?.godName).toContain("Succubus");
    const guide = spiritGuide(game);
    expect(guide[0]).toContain(p!.godName);
    expect(guide[0]).toContain(p!.motto);
  });

  it("persists faction through save/load", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    game.chooseFaction("綠");
    const restored = OmniCardGame.fromJSON(JSON.parse(JSON.stringify(game.toJSON())));
    expect(restored.factionInfo?.id).toBe("FANG-GREEN");
    expect(restored.snapshot().faction).toBe("FANG-GREEN");
  });
});

describe("faction achievements", () => {
  it("ACH-FANG on joining a faction; ACH-FANG-03 after 3 faction wins", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 1, enemyAttackEveryTurns: 99,
      config: { enemyHp: 1, enemyAttackPower: 0, startingHp: 30 }
    });
    expect(game.badgesEarned).not.toContain("ACH-FANG");
    game.chooseFaction("赤");
    expect(game.badgesEarned).toContain("ACH-FANG");
    game.attackEnemy(5); // win 1
    expect(game.badgesEarned).not.toContain("ACH-FANG-03");
    const g2 = new OmniCardGame({
      handSize: 0, deckSize: 30, deckSeed: 2, enemyAttackEveryTurns: 99,
      config: { enemyHp: 1, enemyAttackPower: 0, startingHp: 30 }
    });
    g2.chooseFaction("赤");
    const internal = g2 as unknown as { factionWins: number };
    internal.factionWins = 2;
    g2.attackEnemy(5); // win 3rd
    expect(g2.badgesEarned).toContain("ACH-FANG-03");
  });
});

describe("hero god summon quotes", () => {
  it("playing a DC05 card logs the god's summon quote", () => {
    const game = new OmniCardGame({
      handSize: 0, deckSize: 10, deckSeed: 4, startingMana: 10, maxMana: 10,
      startingHand: ["DC05-008"], collection: ["DC05-008"],
      enemyAttackEveryTurns: 99,
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30 }
    });
    game.chooseFaction("黑");
    game.startTurn();
    game.advancePhase();
    game.playCard("DC05-008", [1]);
    const log = game.eventLog.join("\n");
    expect(log).toContain("DC05-008".length > 0 ? "死神" : "");
    expect(log).toMatch(/【.*】/);
  });

  it("every faction has a non-empty summon quote", () => {
    for (const f of FACTIONS) {
      expect(f.summonQuote.length).toBeGreaterThan(0);
    }
  });
});
