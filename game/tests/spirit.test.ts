import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { assessSituation, autoPlayTurn, explainCard, explainDeck, spiritGuide, suggestBestPlay } from "../src/omni-spirit.js";

function newGame(hand: string[], mana: number): OmniCardGame {
  return new OmniCardGame({
    startingMana: mana,
    handSize: 0,
    deckSize: hand.length + 2,
    deckSeed: 3,
    startingHand: hand,
    collection: hand,
    enemyAttackEveryTurns: 99
  });
}

describe("omni spirit: deck explanation (zero-compute)", () => {
  it("explains every card in the deck", () => {
    const lines = explainDeck(["OMNI-001", "DC03-009"]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("萬能之始");
    expect(lines[0]).toContain("選擇 1");
    expect(lines[1]).toContain("閘道");
    expect(explainCard("UNKNOWN-X")).toContain("未知卡牌");
  });
});

describe("omni spirit: guidance", () => {
  it("guides the player through the current phase", () => {
    const game = newGame(["OMNI-002"], 3);
    game.startTurn();
    const hints = spiritGuide(game);
    expect(hints[0]).toContain("萬能卡牌精靈");
    expect(hints.some((h) => h.includes("任務"))).toBe(true);
    expect(hints.some((h) => h.includes("MAIN") || h.includes("抽牌"))).toBe(true);
  });
});

describe("omni spirit: best-play suggestion and auto-play", () => {
  it("suggests the highest-value affordable card in MAIN", () => {
    const game = newGame(["OMNI-001", "OMNI-002"], 3);
    game.startTurn();
    game.advancePhase();
    const suggestion = suggestBestPlay(game);
    expect(suggestion).not.toBeNull();
    expect(["OMNI-001", "OMNI-002"]).toContain(suggestion!.cardId);
    expect(suggestion!.path[0]).toBe(1);
  });

  it("returns null outside MAIN phase", () => {
    const game = newGame(["OMNI-002"], 3);
    expect(suggestBestPlay(game)).toBeNull();
  });

  it("autoPlayTurn plays suggested cards and advances to END", () => {
    const game = newGame(["OMNI-002", "OMNI-003"], 5);
    game.startTurn();
    game.advancePhase();
    const notes = autoPlayTurn(game);
    expect(notes.length).toBeGreaterThan(0);
    const snap = game.snapshot();
    expect(snap.phase).toBe("END");
    expect(snap.playedGateIds.length).toBeGreaterThan(0);
  });
});

describe("omni spirit: situational awareness", () => {
  it("flags quests pending and gives base hints", () => {
    const game = newGame(["OMNI-003"], 3);
    game.startTurn();
    const s = assessSituation(game);
    expect(s.questsPending).toBeGreaterThan(0);
    expect(s.hints.length).toBeGreaterThan(0);
    expect(s.lethalThreat).toBe(false);
  });

  it("flags embargo near win and still suggests a play", () => {
    const game = newGame(["DC03-009", "OMNI-002"], 8);
    game.startTurn();
    game.advancePhase();
    game.playCard("DC03-009", [1]); // embargo 3, threshold 4 -> near win
    const s = assessSituation(game);
    expect(s.embargoNearWin).toBe(true);
    expect(suggestBestPlay(game)).not.toBeNull();
  });

  it("flags imbalance danger above 0.7", () => {
    const game = newGame(["JAK-PB-02", "JAK-PB-02"], 4);
    game.startTurn();
    game.advancePhase();
    game.playCard("JAK-PB-02", [1]); // imbalance 0.5
    expect(assessSituation(game).imbalanceDanger).toBe(false);
    game.playCard("JAK-PB-02", [1]); // imbalance 1.0 (capped)
    expect(assessSituation(game).imbalanceDanger).toBe(true);
  });

  it("reports daily quest progress and hints when one step away", () => {
    const game = newGame([], 0);
    const quests = game.dailyQuests(2); // seed 2 includes a damage quest (target 20)
    const dmg = quests.find((q) => q.condition?.kind === "damage");
    if (dmg === undefined) throw new Error("seed 2 must include a damage quest");
    game.attackEnemy(19);
    const s = assessSituation(game);
    expect(s.questHints.some((h) => h.includes(`19/${dmg.condition!.target}`))).toBe(true);
    expect(s.hints.some((h) => h.includes(dmg.name))).toBe(true); // one step away
  });

});

describe("omni spirit: loadout suggestions", () => {
  it("suggests class, relics and talents when loadout is empty", () => {
    const game = newGame([], 0);
    const s = assessSituation(game);
    expect(s.loadoutHints.length).toBeGreaterThanOrEqual(4);
    expect(s.loadoutHints.some((h) => h.includes("chooseClass"))).toBe(true);
    expect(s.loadoutHints.some((h) => h.includes("RELIC-W1"))).toBe(true);
    expect(spiritGuide(game).some((h) => h.includes("chooseClass"))).toBe(true);
  });

  it("stops suggesting once class and relics are equipped", () => {
    const game = new OmniCardGame({ startingMana: 0, handSize: 0, deckSize: 2, deckSeed: 3, startingHand: [], collection: [], currency: 5000 });
    game.chooseClass("mage");
    game.equipRelic("RELIC-W1");
    game.equipRelic("RELIC-A1");
    game.equipRelic("RELIC-C1");
    const s = assessSituation(game);
    expect(s.loadoutHints.some((h) => h.includes("chooseClass"))).toBe(false);
    expect(s.loadoutHints.some((h) => h.includes("RELIC"))).toBe(false);
    expect(s.loadoutHints.some((h) => h.includes("buyTalent"))).toBe(true);
  });
});

describe("omni spirit: self-learning memory (永恆覺醒 in gameplay loop)", () => {
  it("autoPlayTurn records game results into spirit memory and suggests best config", async () => {
    const { autoPlayTurn, spiritMemoryStats, spiritSuggestFromMemory, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    expect(spiritMemoryStats().sampleCount).toBe(0);
    const game = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 11, startingMana: 3,
      enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
    });
    game.chooseFaction("赤");
    game.chooseClass("warrior");
    game.completeQuest("NEWBIE-001");
    let guard = 0;
    while (game.status === "in_progress" && guard < 30) {
      try {
        game.startTurn();
        game.advancePhase();
        autoPlayTurn(game);
        game.endTurn();
      } catch {
        break;
      }
      guard += 1;
    }
    const stats = spiritMemoryStats();
    expect(stats.sampleCount).toBeGreaterThan(0);
    expect(stats.winRate).toBe(1); // enemyHp 5 -> bot wins
    expect(spiritSuggestFromMemory(1)).toContain("FANG-RED");
    resetSpiritMemory();
    expect(spiritMemoryStats().sampleCount).toBe(0);
  });

  it("spiritGuide surfaces self-learning recommendation from memory", async () => {
    const { autoPlayTurn, spiritGuide, spiritMemoryStats, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 11 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    expect(spiritMemoryStats().sampleCount).toBeGreaterThanOrEqual(3);
    const g2 = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 21, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g2.completeQuest("NEWBIE-001");
    g2.startTurn();
    const hints = spiritGuide(g2);
    expect(hints.some((h) => h.includes("\u81ea\u6211\u5b78\u7fd2"))).toBe(true);
    expect(hints.some((h) => h.includes("FANG-RED"))).toBe(true);
    resetSpiritMemory();
    expect(spiritMemoryStats().sampleCount).toBe(0);
  });

  it("spirit memory persists via export/load and guide shows awakening level", async () => {
    const { autoPlayTurn, spiritGuide, spiritMemoryStats, exportSpiritMemory, loadSpiritMemory, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 31 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    expect(spiritMemoryStats().sampleCount).toBeGreaterThanOrEqual(3);
    const saved = exportSpiritMemory();
    resetSpiritMemory();
    expect(spiritMemoryStats().sampleCount).toBe(0);
    expect(loadSpiritMemory(saved)).toBe(true);
    expect(spiritMemoryStats().sampleCount).toBeGreaterThanOrEqual(3);
    expect(spiritMemoryStats().awakeningLevelName).toBe("dormant");
    expect(loadSpiritMemory("{bad json")).toBe(false);
    expect(loadSpiritMemory(JSON.stringify({ samples: "x", wins: 0, byConfig: {} }))).toBe(false);
    expect(spiritMemoryStats().sampleCount).toBeGreaterThanOrEqual(3);
    const g2 = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 41, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g2.completeQuest("NEWBIE-001");
    g2.startTurn();
    const hints = spiritGuide(g2);
    expect(hints.some((h) => h.includes("\u89ba\u9192\u7b49\u7d1a"))).toBe(true);
    expect(hints.some((h) => h.includes("FANG-RED"))).toBe(true);
    resetSpiritMemory();
  });

  it("spiritRecommendLoadout parses memory into structured opening advice shown in guide", async () => {
    const { autoPlayTurn, spiritGuide, spiritRecommendLoadout, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 51 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const rec = spiritRecommendLoadout();
    expect(rec).not.toBeNull();
    expect(rec?.factionId).toBe("FANG-RED");
    expect(rec?.classId).toBe("warrior");
    expect(rec?.winRate).toBe(1);
    expect(rec?.avgScore).toBeGreaterThan(0);
    expect(rec?.samples).toBeGreaterThanOrEqual(3);
    const g2 = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 61, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g2.completeQuest("NEWBIE-001");
    g2.startTurn();
    const hints = spiritGuide(g2);
    expect(hints.some((h) => h.includes("\u958b\u5c40\u5efa\u8b70"))).toBe(true);
    expect(hints.some((h) => h.includes("FANG-RED") && h.includes("\u9078\u64c7"))).toBe(true);
    expect(hints.some((h) => h.includes("\u5e73\u5747") && h.includes("\u56de\u5408"))).toBe(true);
    resetSpiritMemory();
    expect(spiritRecommendLoadout()).toBeNull();
  });

  it("spiritAudit validates card choice trees via eternal vigilance (diagnose)", async () => {
    const { spiritAuditCard, spiritAuditDeck, autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    const { ALL_CARDS } = await import("../src/deck.js");
    resetSpiritMemory();
    expect(spiritAuditCard("BASIC-001")).toEqual([]);
    expect(spiritAuditCard("NOPE-999").length).toBeGreaterThan(0);
    expect(spiritAuditDeck(ALL_CARDS.map((c) => c.cardId))).toEqual([]);
    const game = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 71, startingMana: 3,
      enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
    });
    game.completeQuest("NEWBIE-001");
    game.startTurn();
    game.advancePhase();
    const notes = autoPlayTurn(game);
    expect(Array.isArray(notes)).toBe(true);
    resetSpiritMemory();
  });

  it("daily quest rewards get memory bonus when faction matches recommendation", async () => {
    const { autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 81 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const g = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 91, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g.chooseFaction("\u8d64");
    const dmg = g.dailyQuests(1).find((q) => q.reward.currency !== undefined);
    if (dmg === undefined || dmg.reward.currency === undefined) throw new Error("currency daily missing");
    const before = g.currencyAmount;
    g.completeQuest(dmg.id);
    expect(g.currencyAmount - before).toBe(Math.round(dmg.reward.currency * 2));
    const g2 = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 92, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30 }
    });
    g2.chooseFaction("\u9752");
    const d2 = g2.dailyQuests(1).find((q) => q.reward.currency !== undefined);
    if (d2 === undefined || d2.reward.currency === undefined) throw new Error("currency daily missing");
    const before2 = g2.currencyAmount;
    g2.completeQuest(d2.id);
    expect(g2.currencyAmount - before2).toBe(d2.reward.currency);
    const g3 = new OmniCardGame({
      handSize: 4, deckSize: 12, deckSeed: 93, startingMana: 3,
      config: { enemyHp: 20, enemyAttackPower: 1, startingHp: 30, questMemoryBonusMultiplier: 1 }
    });
    g3.chooseFaction("\u8d64");
    const d3 = g3.dailyQuests(1).find((q) => q.reward.currency !== undefined);
    if (d3 === undefined || d3.reward.currency === undefined) throw new Error("currency daily missing");
    const before3 = g3.currencyAmount;
    g3.completeQuest(d3.id);
    expect(g3.currencyAmount - before3).toBe(d3.reward.currency);
    resetSpiritMemory();
  });

  it("gacha pulls favor the memory-recommended faction color", async () => {
    const { autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    const { findCardDefAny } = await import("../src/deck.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 101 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const g = new OmniCardGame({
      handSize: 0, deckSize: 1, deckSeed: 111, currency: 100000,
      config: { gachaMemoryFactionBonus: 1000 }
    });
    g.chooseFaction("\u8d64");
    const pulled = g.gachaPull(5);
    expect(pulled).toHaveLength(50);
    expect(pulled.some((id) => findCardDefAny(id)?.color === "\u8d64")).toBe(true);
    resetSpiritMemory();
  });

  it("played cards of the memory-recommended color gain multiplied proficiency", async () => {
    const { autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    const { findCardDefAny } = await import("../src/deck.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 121 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const g = new OmniCardGame({
      handSize: 2, deckSize: 4, deckSeed: 131, startingMana: 9,
      startingHand: ["BASIC-001", "BASIC-002"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30 }
    });
    g.startTurn();
    g.advancePhase();
    g.playCard("BASIC-001", [1]);
    expect(g.proficiencyOf("BASIC-001").uses).toBe(2);
    g.playCard("BASIC-002", [1]);
    const c2 = findCardDefAny("BASIC-002")?.color;
    expect(g.proficiencyOf("BASIC-002").uses).toBe(c2 === "\u8d64" ? 2 : 1);
    const g2 = new OmniCardGame({
      handSize: 2, deckSize: 4, deckSeed: 132, startingMana: 9,
      startingHand: ["BASIC-001"],
      config: { enemyHp: 20, enemyAttackPower: 0, startingHp: 30, proficiencyMemoryColorMultiplier: 1 }
    });
    g2.startTurn();
    g2.advancePhase();
    g2.playCard("BASIC-001", [1]);
    expect(g2.proficiencyOf("BASIC-001").uses).toBe(1);
    resetSpiritMemory();
  });

  it("expedition rewards get memory bonus when faction matches recommendation", async () => {
    const { autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 141 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const mk = (mult?: number) => new OmniCardGame({
      handSize: 2, deckSize: 4, deckSeed: 151, startingMana: 9, currency: 0,
      startingHand: ["BASIC-001"],
      collection: ["BASIC-001"],
      config: {
        enemyHp: 20, enemyAttackPower: 0, startingHp: 30,
        proficiencyRankThresholds: [0, 100, 1000, 10000, 100000],
        ...(mult !== undefined ? { expeditionMemoryBonusMultiplier: mult } : {})
      }
    });
    const run = (g: OmniCardGame) => {
      g.startTurn();
      g.advancePhase();
      g.playCard("BASIC-001", [1]);
      g.startExpedition("EXP-01", "BASIC-001");
      g.endTurn();
    };
    const g = mk();
    g.chooseFaction("\u8d64");
    run(g);
    expect(g.currencyAmount).toBe(300);
    const g2 = mk();
    g2.chooseFaction("\u9752");
    run(g2);
    expect(g2.currencyAmount).toBe(150);
    const g3 = mk(1);
    g3.chooseFaction("\u8d64");
    run(g3);
    expect(g3.currencyAmount).toBe(150);
    resetSpiritMemory();
  });

  it("shop prices discount memory-recommended faction color cards", async () => {
    const { autoPlayTurn, resetSpiritMemory } = await import("../src/omni-spirit.js");
    resetSpiritMemory();
    for (let i = 0; i < 3; i += 1) {
      const game = new OmniCardGame({
        handSize: 4, deckSize: 12, deckSeed: 161 + i, startingMana: 3,
        enemyAttackEveryTurns: 2, config: { enemyHp: 5, enemyAttackPower: 0, startingHp: 30 }
      });
      game.chooseFaction("\u8d64");
      game.chooseClass("warrior");
      game.completeQuest("NEWBIE-001");
      let guard = 0;
      while (game.status === "in_progress" && guard < 30) {
        try {
          game.startTurn();
          game.advancePhase();
          autoPlayTurn(game);
          game.endTurn();
        } catch {
          break;
        }
        guard += 1;
      }
    }
    const g = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 171, currency: 100 });
    g.chooseFaction("\u8d64");
    g.buyCard("BASIC-001");
    expect(g.currencyAmount).toBe(60);
    g.buyCard("BASIC-002");
    expect(g.currencyAmount).toBe(10);
    const g2 = new OmniCardGame({
      handSize: 0, deckSize: 1, deckSeed: 172, currency: 100,
      config: { shopMemoryFactionDiscount: 0 }
    });
    g2.chooseFaction("\u8d64");
    g2.buyCard("BASIC-001");
    expect(g2.currencyAmount).toBe(50);
    resetSpiritMemory();
  });
});
