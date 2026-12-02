import { describe, expect, it } from "vitest";

import { OmniCardGame } from "../src/engine.js";
import { ALL_CARDS } from "../src/deck.js";
import { buildShop, LEVEL_REWARD, priceOfCard, rarityOfCard, shardCostOfCard, SHOP_SIZE } from "../src/collection.js";
import { ValidationError } from "../../src/index.js";
import { ACHIEVEMENTS } from "../src/achievements.js";

describe("achievements: badges", () => {
  it("grants ACH-CANON-12 once all 12 OMNI-CANON cards are owned", () => {
    const canonIds = ALL_CARDS.filter((c) => c.cardId.startsWith("DC03-")).map((c) => c.cardId);
    expect(canonIds).toHaveLength(12);
    const game = new OmniCardGame({ collection: [...canonIds.slice(0, 11)], currency: 10000 });
    expect(game.badgesEarned).not.toContain("ACH-CANON-12");
    game.buyCard(canonIds[11]!);
    expect(game.badgesEarned).toContain("ACH-CANON-12");
  });
});

describe("collection: fixed rarity and color", () => {
  it("rarity and color come from the card definition, not from drawing", () => {
    expect(rarityOfCard("JAK-ART-01")).toBe("聖骸");
    expect(rarityOfCard("DC01-001")).toBe("普通"); // 未標 = 普通
    expect(priceOfCard("JAK-ART-01")).toBe(800);
    expect(shardCostOfCard("JAK-ART-01")).toBe(16);
    const def = ALL_CARDS.find((c) => c.cardId === "JAK-UNI-02");
    expect(def?.color).toBe("橙");
  });

  it("shop lists only unowned cards, at most SHOP_SIZE", () => {
    const catalog = ALL_CARDS.map((c) => c.cardId);
    const owned = ["OMNI-001", "OMNI-002"];
    const shop = buildShop(catalog, owned, 42);
    expect(shop.length).toBeLessThanOrEqual(SHOP_SIZE);
    expect(shop).not.toContain("OMNI-001");
    expect(shop).not.toContain("OMNI-002");
    for (const id of shop) expect(catalog).toContain(id);
  });
});

describe("collection: buy with 萬能幣", () => {
  it("buyCard deducts currency and adds the card to the collection", () => {
    const g = new OmniCardGame({ currency: 200, collection: ["OMNI-001"], startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    const before = g.currencyAmount;
    g.buyCard("OMNI-002"); // 普通 50
    expect(g.currencyAmount).toBe(before - 50);
    expect(g.collectionCards).toContain("OMNI-002");
    expect(g.shopCards).not.toContain("OMNI-002");
  });

  it("buyCard rejects when currency is short or card already owned", () => {
    const g = new OmniCardGame({ currency: 10, collection: ["OMNI-001"], startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(() => g.buyCard("JAK-ART-01")).toThrow(ValidationError); // 聖骸 800
    expect(() => g.buyCard("OMNI-001")).toThrow(ValidationError); // 已擁有
  });
});

describe("collection: synthesize with 萬能卡牌碎片", () => {
  it("synthesizeCard deducts shards by rarity and adds the card", () => {
    const g = new OmniCardGame({ shards: 20, collection: [], startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    g.synthesizeCard("JAK-PB-02"); // 稀有 6
    expect(g.shardCount).toBe(14);
    expect(g.collectionCards).toContain("JAK-PB-02");
  });

  it("synthesizeCard rejects when shards are short", () => {
    const g = new OmniCardGame({ shards: 2, collection: [], startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    expect(() => g.synthesizeCard("JAK-ART-01")).toThrow(ValidationError); // 聖骸 16
  });
});

describe("collection: level reward feeds the economy", () => {
  it("completeLevel grants currency and shards, then a card can be bought from the reward", () => {
    const g = new OmniCardGame({ currency: 0, shards: 0, collection: [], startingHand: ["OMNI-001"], handSize: 0, deckSize: 1, deckSeed: 1 });
    g.completeLevel();
    expect(g.currencyAmount).toBe(LEVEL_REWARD.currency);
    expect(g.shardCount).toBe(LEVEL_REWARD.shards);
    g.buyCard("OMNI-002"); // 50 <= 100
    expect(g.collectionCards).toContain("OMNI-002");
  });
});

describe("collection: engine deck uses owned cards only", () => {
  it("deck is built from the collection, and snapshot exposes collection state", () => {
    const g = new OmniCardGame({
      collection: ["OMNI-001", "OMNI-002", "OMNI-003"],
      startingHand: ["OMNI-001"],
      handSize: 0,
      deckSize: 3,
      deckSeed: 2
    });
    const snap = g.snapshot();
    expect(snap.collection).toEqual(["OMNI-001", "OMNI-002", "OMNI-003"]);
    expect(snap.deckCount).toBe(3); // startingHand bypasses the deck
    for (const id of g.handCards) expect(snap.collection).toContain(id);
    expect(snap.shop.length).toBeLessThanOrEqual(SHOP_SIZE);
    expect(snap.shop).not.toContain("OMNI-001");
  });

  it("playing a card works from a collection-built deck", () => {
    const g = new OmniCardGame({
      collection: ["OMNI-002"],
      startingMana: 9,
      startingHand: ["OMNI-002"],
      handSize: 0,
      deckSize: 1,
      deckSeed: 1,
      enemyHp: 4
    });
    g.startTurn();
    g.advancePhase();
    g.playCard("OMNI-002", [1, 2]);
    expect(g.snapshot().status).toBe("won");
  });
});
describe("achievements: ACH-ALL completionist badge", () => {
  it("grants ACH-ALL once every other badge is earned", () => {
    const game = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1 });
    const internal = game as unknown as { badges: Set<string> };
    for (const id of ACHIEVEMENTS.map((a) => a.id).filter((id) => id !== "ACH-ALL")) {
      internal.badges.add(id);
    }
    expect(game.badgesEarned).not.toContain("ACH-ALL");
    game.attackEnemy(0); // triggers awardBadge path via checkEnd? no-op; use win path
    const g2 = new OmniCardGame({ handSize: 0, deckSize: 1, deckSeed: 1, config: { enemyHp: 1, enemyAttackPower: 0, startingHp: 30 } });
    const i2 = g2 as unknown as { badges: Set<string> };
    for (const id of ACHIEVEMENTS.map((a) => a.id).filter((id) => id !== "ACH-ALL" && id !== "ACH-WIN-01")) {
      i2.badges.add(id);
    }
    g2.attackEnemy(5); // win -> awardBadge(ACH-WIN-01) -> all earned -> ACH-ALL
    expect(g2.badgesEarned).toContain("ACH-WIN-01");
    expect(g2.badgesEarned).toContain("ACH-ALL");
  });
});
