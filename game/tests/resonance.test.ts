import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { DEFAULT_GAME_CONFIG } from "../src/config.js";

describe("resonance chain", () => {
  it("default resonanceMaxChain is 3 and chained same-color plays boost later effects", () => {
    expect(DEFAULT_GAME_CONFIG.resonanceMaxChain).toBe(3);
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 401,
      startingMana: 9,
      startingHand: ["BASIC-001", "BASIC-001"],
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    const hp0 = game.snapshot().enemyHp;
    game.playCard("BASIC-001", [1]);
    const d1 = hp0 - game.snapshot().enemyHp;
    game.playCard("BASIC-001", [1]);
    const d2 = hp0 - d1 - game.snapshot().enemyHp;
    expect(d2).toBe(d1 + 1);
    expect(game.snapshot().log.some((l) => l.includes("\u5171\u9cf4\u93c8"))).toBe(true);
  });

  it("resonanceMaxChain 1 disables the chain bonus (legacy behavior)", () => {
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 4,
      deckSeed: 402,
      startingMana: 9,
      startingHand: ["BASIC-001", "BASIC-001"],
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30, resonanceMaxChain: 1 }
    });
    game.startTurn();
    game.advancePhase();
    const hp0 = game.snapshot().enemyHp;
    game.playCard("BASIC-001", [1]);
    const d1 = hp0 - game.snapshot().enemyHp;
    game.playCard("BASIC-001", [1]);
    const d2 = hp0 - d1 - game.snapshot().enemyHp;
    expect(d2).toBe(d1);
  });

  it("suggestBestPlay scores chain potential of same-color follow-ups higher", async () => {
    const { suggestBestPlay } = await import("../src/omni-spirit.js");
    const mk = (maxChain: number) => {
      const game = new OmniCardGame({
        handSize: 2,
        deckSize: 2,
        deckSeed: 403,
        startingMana: 9,
        startingHand: ["BASIC-001", "BASIC-001"],
        config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30, resonanceMaxChain: maxChain }
      });
      game.startTurn();
      game.advancePhase();
      game.playCard("BASIC-001", [1]);
      return game;
    };
    const sOn = suggestBestPlay(mk(3));
    const sOff = suggestBestPlay(mk(1));
    expect(sOn?.cardId).toBe("BASIC-001");
    expect(sOff?.cardId).toBe("BASIC-001");
    expect(sOn!.score).toBeGreaterThan(sOff!.score);
  });

  it("spiritGuide surfaces the active resonance chain hint", async () => {
    const { spiritGuide } = await import("../src/omni-spirit.js");
    const game = new OmniCardGame({
      handSize: 2,
      deckSize: 2,
      deckSeed: 404,
      startingMana: 9,
      startingHand: ["BASIC-001", "BASIC-001"],
      config: { enemyHp: 50, enemyAttackPower: 0, startingHp: 30 }
    });
    game.startTurn();
    game.advancePhase();
    game.playCard("BASIC-001", [1]);
    game.playCard("BASIC-001", [1]);
    const hints = spiritGuide(game);
    expect(hints.some((h) => h.includes("\u5171\u9cf4\u93c8") && h.includes("x2"))).toBe(true);
  });
});
