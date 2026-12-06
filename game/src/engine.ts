import {
  detectChoiceCycle,
  parseChoiceGateId,
  validateChoiceTree,
  ValidationError,
  ValidationErrorCode,
  type ChoiceGate,
  type ChoiceGateId
} from "../../src/index.js";

import { buildCardChoiceTree } from "./choice-tree.js";
import { findCardDefAny, ALL_CARDS, shuffle } from "./deck.js";
import { buildShop, LEVEL_REWARD, priceOfCard, shardCostOfCard } from "./collection.js";
import { applyEffectToState, enemyAttack, type CombatState } from "./combat.js";
import { parseEffect } from "./effects.js";
import { dailyQuests, findQuest, NEWBIE_QUESTS, type QuestConditionKind, type QuestDef } from "./quests.js";
import { spiritRecommendLoadout } from "./omni-spirit.js";
import { pullCardId, pullCardIdAtLeast, pullRarity, RARITY_ORDER } from "./gacha.js";
import { findTalent, heroExpMultiplier, heroMaxHpBonus, talentDiscount, type TalentDef } from "./talents.js";
import { findRelic, relicTotals, RELIC_MAX_LEVEL, type RelicDef, type RelicSlot } from "./relics.js";
import { findHeroClass, type HeroClassDef } from "./classes.js";
import { FACTIONS, findFaction, type FactionDef } from "./factions.js";
import { ACHIEVEMENTS } from "./achievements.js";
import { DEFAULT_GAME_CONFIG, DIFFICULTY_PRESETS, mergeGameConfig, type Difficulty, type GameConfig, type GameConfigOverride } from "./config.js";
import { proficiencyRankName } from "./proficiency.js";
import { buildExpeditions, type ExpeditionDef } from "./expedition.js";
import { buildTurnTimeline, validateTimeline } from "./timeline.js";
import { CARD_COLORS, PHASES, PHASES_WITH_ENEMY, type CardColor, type GachaHistoryEntry, type GamePhase, type GameStatus, type OmniCardDef, type OmniCardSnapshot } from "./types.js";

export interface OmniCardGameOptions {
  startingMana?: number;
  maxMana?: number;
  startingHp?: number;
  enemyHp?: number;
  handSize?: number;
  deckSize?: number;
  deckSeed?: number;
  enemyAttackPower?: number;
  enemyAttackEveryTurns?: number;
  startingHand?: string[];
  collection?: string[];
  currency?: number;
  shards?: number;
  config?: GameConfigOverride;
  difficulty?: Difficulty;
  deck?: string[];
  startingLevel?: number;
}


export class OmniCardGame {
  private turn = 0;
  private level = 1;
  private phaseIndex = -1;
  private mana = 0;
  private maxMana = 0;
  private maxManaCap = DEFAULT_GAME_CONFIG.maxManaCap;
  private readonly config: GameConfig;
  private stack: ChoiceGate[] = [];
  private timeline: ChoiceGate[] = [];
  private playedGateIds: ChoiceGateId[] = [];
  private combat: CombatState;
  private deck: string[];
  private hand: string[] = [];
  private discard: string[] = [];
  private log: string[] = [];
  private gameStatus: GameStatus = "in_progress";
  private enemyAttackPower: number;
  private enemyAttackEveryTurns: number;
  private startingManaRef = 0;
  private envDiscountUsed = false;
  private pendingDamageReduce = 0;
  private pendingManaDrain = 0;
  private pendingThorns = 0;
  private pendingBurn = 0;
  private pendingWard = 0;
  private pendingFreeze = 0;
  private pendingVolt = 0;
  private pendingSurge = 0;
  private pendingChain = 0;
  private pendingBloom = 0;
  private pendingSpore = 0;
  private pendingRoot = 0;
  private pendingTide = 0;
  private pendingMirror = 0;
  private pendingVeil = 0;
  private pendingRadiance = 0;
  private pendingBlessing = 0;
  private cardsPlayedThisTurn = 0;
  private imbalance = 0;
  private entropy = 0;
  private eventTriggers = 0;
  private collection: string[] = [];
  private shards = 0;
  private currency = 0;
  private shop: string[] = [];
  private readonly completedQuests: string[] = [];
  private readonly questStats: Record<QuestConditionKind, number> = { damage: 0, draw: 0, embargo: 0, win: 0, play: 0, upgrade: 0, gacha: 0 };
  private pullCounter = 0;
  private readonly gachaHistory: GachaHistoryEntry[] = [];
  private heroExp = 0;
  private heroLevel = 1;
  private readonly talents = new Map<string, number>();
  private readonly relics = new Map<RelicSlot, string>();
  private readonly relicLevels = new Map<RelicSlot, number>();
  private heroClass: HeroClassDef | null = null;
  private faction: FactionDef | null = null;
  private factionWins = 0;
  private readonly deckSeedValue: number;
  private readonly proficiencies = new Map<string, { uses: number; level: number }>();
  private activeExpedition: { def: ExpeditionDef; cardId: string; turnsLeft: number } | null = null;
  private bankedMana = 0;
  private readonly badges = new Set<string>();
  private minHpThisGame = Number.POSITIVE_INFINITY;
  private lastColor: string | null = null;
  private chainCount = 0;
  private rewindsLeft = 0;
  private readonly whispered = new Set<string>();
  private lastPlay: { cardId: string; cost: number } | null = null;

  constructor(options?: OmniCardGameOptions) {
    const preset = options?.difficulty !== undefined ? DIFFICULTY_PRESETS[options.difficulty] : undefined;
    this.config = mergeGameConfig(DEFAULT_GAME_CONFIG, { ...preset, ...options?.config } as GameConfigOverride);
    this.rewindsLeft = this.config.rewindUsesPerGame;
    const startingMana = options?.startingMana ?? 0;
    if (!Number.isSafeInteger(startingMana) || startingMana < 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Starting Mana",
        message: `startingMana must be a non-negative integer, received: ${String(startingMana)}`,
        details: { startingMana }
      });
    }
    const maxMana = options?.maxMana ?? this.config.maxManaCap;
    if (!Number.isSafeInteger(maxMana) || maxMana < 1) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Max Mana",
        message: `maxMana must be a positive integer, received: ${String(maxMana)}`,
        details: { maxMana }
      });
    }
    const startingHp = options?.startingHp ?? this.config.startingHp;
    const enemyHp = options?.enemyHp ?? this.config.enemyHp;
    if (!Number.isSafeInteger(startingHp) || startingHp <= 0 || !Number.isSafeInteger(enemyHp) || enemyHp <= 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid HP",
        message: "startingHp and enemyHp must be positive integers",
        details: { startingHp, enemyHp }
      });
    }
    this.maxManaCap = maxMana;
    this.startingManaRef = startingMana;
    this.maxMana = Math.max(maxMana, startingMana);
    this.mana = startingMana;
    this.combat = { hp: startingHp, enemyHp, maxEnemyHp: enemyHp, armor: 0, enemyArmor: 0, damageDealt: 0, damageTaken: 0, status: {} };
    const handSize = options?.handSize ?? this.config.handSize;
    if (!Number.isSafeInteger(handSize) || handSize < 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Hand Size",
        message: `handSize must be a non-negative integer, received: ${String(handSize)}`,
        details: { handSize }
      });
    }
    const owned = options?.collection ?? (options?.startingHand !== undefined ? [...options.startingHand] : undefined);
    this.collection.push(...(owned ?? []));
    this.currency = options?.currency ?? 0;
    this.shards = options?.shards ?? 0;
    this.deckSeedValue = options?.deckSeed ?? 1;
    this.shop = buildShop(ALL_CARDS.map((c) => c.cardId), this.collection, options?.deckSeed ?? 1);
    const deckSource = options?.deck !== undefined && options.deck.length > 0 ? options.deck : owned !== undefined && owned.length > 0 ? owned : ALL_CARDS.map((c) => c.cardId);
    const size = options?.deckSize ?? this.config.deckSize;
    const repeated: string[] = [];
    for (let i = 0; i < size; i += 1) repeated.push(deckSource[i % deckSource.length] as string);
    this.deck = shuffle(repeated);
    if (options?.startingHand !== undefined) {
      for (const id of options.startingHand) {
        if (findCardDefAny(id) === undefined) {
          throw new ValidationError({
            code: ValidationErrorCode.ChoiceTreeUnknownChild,
            title: "Unknown Card",
            message: `Unknown card in startingHand: ${id}`,
            details: { cardId: id }
          });
        }
      }
      this.hand = [...options.startingHand];
    } else {
      for (let i = 0; i < handSize && this.deck.length > 0; i += 1) {
        const card = this.deck.pop();
        if (card !== undefined) {
          this.hand.push(card);
        }
      }
    }
    this.enemyAttackPower = options?.enemyAttackPower ?? this.config.enemyAttackPower;
    this.enemyAttackEveryTurns = options?.enemyAttackEveryTurns ?? this.config.enemyAttackEveryTurns;
    this.log.push(`開局：HP ${startingHp} vs 敵方 ${enemyHp}，手牌 ${this.hand.length} 張，收藏 ${this.collection.length} 張，萬能幣 ${this.currency}，碎片 ${this.shards}`);
    this.log.push(`場域色：${this.fieldColor}`);
  }

  get gameConfig(): GameConfig {
    return this.config;
  }

  get currentTurn(): number {
    return this.turn;
  }

  private get effectivePhases(): readonly GamePhase[] {
    return this.config.enemyTurnEnabled ? PHASES_WITH_ENEMY : PHASES;
  }

  get currentPhase(): GamePhase | undefined {
    return this.effectivePhases[this.phaseIndex];
  }

  get currentMana(): number {
    return this.mana;
  }

  get maxManaValue(): number {
    return this.maxMana;
  }

  get activePath(): readonly ChoiceGate[] {
    return this.stack;
  }

  get handCards(): readonly string[] {
    return this.hand;
  }

  get status(): GameStatus {
    return this.gameStatus;
  }

  get fieldColor(): CardColor {
    return CARD_COLORS[this.turn % CARD_COLORS.length] as CardColor;
  }

  get imbalanceValue(): number {
    return this.imbalance;
  }

  get entropyValue(): number {
    return this.entropy;
  }

  get eventTriggerCount(): number {
    return this.eventTriggers;
  }

  get collectionCards(): readonly string[] {
    return this.collection;
  }

  get shardCount(): number {
    return this.shards;
  }

  get currencyAmount(): number {
    return this.currency;
  }

  get shopCards(): readonly string[] {
    return this.shop;
  }

  get hp(): number {
    return this.combat.hp;
  }

  get enemyHp(): number {
    return this.combat.enemyHp;
  }

  get armor(): number {
    return this.combat.armor;
  }

  get deckCount(): number {
    return this.deck.length;
  }

  get discardCount(): number {
    return this.discard.length;
  }

  get eventLog(): readonly string[] {
    return this.log;
  }

  private awardBadge(id: string): void {
    if (this.badges.has(id)) {
      return;
    }
    this.badges.add(id);
    if (id !== "ACH-ALL" && ACHIEVEMENTS.every((a) => a.id === "ACH-ALL" || this.badges.has(a.id))) {
      this.awardBadge("ACH-ALL");
    }
    this.log.push(`\u6210\u5c31\u5fbd\u7ae0\uff1a${id}（\u672c\u5c40\u50b7\u5bb3 +${this.config.achievementDamageBonus}/\u679a\uff09`);
  }

  private checkCollectionAchievements(): void {
    const canonIds = ALL_CARDS.filter((c) => c.cardId.startsWith("DC03-")).map((c) => c.cardId);
    if (canonIds.length > 0 && canonIds.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-CANON-12");
    }
    const dc06Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC06-")).map((c) => c.cardId);
    if (dc06Ids.length > 0 && dc06Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC06-ALL");
    }
    const dc07Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC07-")).map((c) => c.cardId);
    if (dc07Ids.length > 0 && dc07Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC07-ALL");
    }
    const dc08Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC08-")).map((c) => c.cardId);
    if (dc08Ids.length > 0 && dc08Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC08-ALL");
    }
    const dc09Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC09-")).map((c) => c.cardId);
    if (dc09Ids.length > 0 && dc09Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC09-ALL");
    }
    const dc10Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC10-")).map((c) => c.cardId);
    if (dc10Ids.length > 0 && dc10Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC10-ALL");
    }
    const dc11Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC11-")).map((c) => c.cardId);
    if (dc11Ids.length > 0 && dc11Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC11-ALL");
    }
    const dc12Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC12-")).map((c) => c.cardId);
    if (dc12Ids.length > 0 && dc12Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC12-ALL");
    }
    const dc13Ids = ALL_CARDS.filter((c) => c.cardId.startsWith("DC13-")).map((c) => c.cardId);
    if (dc13Ids.length > 0 && dc13Ids.every((id) => this.collection.includes(id))) {
      this.awardBadge("ACH-DC13-ALL");
    }
  }

  get heroProgress(): { level: number; exp: number; next: number | null } {
    const thresholds = this.config.heroLevelThresholds;
    const next = thresholds[this.heroLevel - 1];
    return { level: this.heroLevel, exp: this.heroExp, next: next !== undefined ? next : null };
  }

  get talentRanks(): ReadonlyMap<string, number> {
    return this.talents;
  }

  grantHeroExp(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }
    this.heroExp += Math.round(amount * heroExpMultiplier(this.talents));
    const thresholds = this.config.heroLevelThresholds;
    while (this.heroLevel - 1 < thresholds.length && this.heroExp >= thresholds[this.heroLevel - 1]!) {
      this.heroLevel += 1;
      this.combat.hp += this.config.heroLevelHpBonus + heroMaxHpBonus(this.talents);
      this.currency += this.config.heroLevelCurrencyBonus;
      this.log.push(`hero level up: Lv.${this.heroLevel} (+${this.config.heroLevelHpBonus} HP, +${this.config.heroLevelCurrencyBonus} coins)`);
    }
  }

  buyTalent(talentId: string): TalentDef {
    const talent = findTalent(talentId);
    if (talent === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Unknown Talent",
        message: `Unknown talent: ${talentId}`,
        details: { talentId }
      });
    }
    const rank = this.talents.get(talent.id) ?? 0;
    if (rank >= talent.maxRank) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Talent Maxed",
        message: `Talent ${talent.id} is already at max rank ${talent.maxRank}`,
        details: { talentId: talent.id, rank }
      });
    }
    if (this.currency < talent.costPerRank) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Currency",
        message: `Talent ${talent.id} costs ${talent.costPerRank}, you have ${this.currency}`,
        details: { talentId: talent.id, cost: talent.costPerRank, currency: this.currency }
      });
    }
    this.currency -= talent.costPerRank;
    const newRank = rank + 1;
    this.talents.set(talent.id, newRank);
    if (talent.id === "TALENT-VITA") {
      this.combat.hp += 3;
    } else if (talent.id === "TALENT-MANA") {
      this.maxMana += 1;
    }
    this.log.push(`talent ${talent.id} rank ${newRank} (-${talent.costPerRank} coins)`);
    return talent;
  }

  get resonanceChain(): { lastColor: string | null; chainCount: number } {
    return { lastColor: this.lastColor, chainCount: this.chainCount };
  }

  get factionInfo(): FactionDef | null {
    return this.faction;
  }

  chooseFaction(colorOrId: string): FactionDef {
    const faction = findFaction(colorOrId);
    if (faction === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Unknown Faction",
        message: `Unknown faction: ${colorOrId}`,
        details: { colorOrId }
      });
    }
    if (this.faction !== null) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Faction Already Chosen",
        message: `Faction already chosen: ${this.faction.id}`,
        details: { factionId: this.faction.id }
      });
    }
    this.faction = faction;
    this.awardBadge("ACH-FANG");
    this.factionWins = 0;
    this.log.push(`faction: ${faction.name} (${faction.heroGodId}) - ${faction.motto}`);
    return faction;
  }

  get heroClassInfo(): HeroClassDef | null {
    return this.heroClass;
  }

  chooseClass(classId: string): HeroClassDef {
    const cls = findHeroClass(classId);
    if (cls === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Unknown Class",
        message: `Unknown hero class: ${classId}`,
        details: { classId }
      });
    }
    if (this.heroClass !== null) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Class Already Chosen",
        message: `Hero class already chosen: ${this.heroClass.id}`,
        details: { classId: this.heroClass.id }
      });
    }
    this.heroClass = cls;
    this.combat.hp += cls.hpBonus;
    this.maxMana += cls.manaBonus;
    this.log.push(`hero class: ${cls.id} (+${cls.hpBonus} HP, +${cls.manaBonus} mana, +${cls.damageBonus} dmg)`);
    return cls;
  }

  get equippedRelics(): ReadonlyMap<RelicSlot, string> {
    return this.relics;
  }

  upgradeRelic(slot: string): number {
    const s = slot.trim().toLowerCase() as RelicSlot;
    const relicId = this.relics.get(s);
    if (relicId === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Slot Empty",
        message: `No relic equipped in slot ${slot}`,
        details: { slot }
      });
    }
    const relic = findRelic(relicId);
    const level = this.relicLevels.get(s) ?? 1;
    if (relic === undefined || level >= RELIC_MAX_LEVEL) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Relic Maxed",
        message: `Relic ${relicId} is already at max level ${RELIC_MAX_LEVEL}`,
        details: { relicId, level }
      });
    }
    const cost = relic.cost * level; // upgrade cost scales with current level
    const price = Math.max(1, Math.round(cost * (1 - talentDiscount(this.talents))));
    if (this.currency < price) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Currency",
        message: `Upgrade ${relicId} costs ${price}, you have ${this.currency}`,
        details: { relicId, cost: price, currency: this.currency }
      });
    }
    this.currency -= price;
    const newLevel = level + 1;
    this.relicLevels.set(s, newLevel);
    this.tickQuestStat("upgrade");
    if (relic.bonusMaxMana > 0) {
      this.maxMana += relic.bonusMaxMana;
    }
    this.log.push(`upgrade relic ${relicId} [${s}] to Lv.${newLevel} (-${price} coins)`);
    return newLevel;
  }

  equipRelic(relicId: string): RelicDef {
    const relic = findRelic(relicId);
    if (relic === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Unknown Relic",
        message: `Unknown relic: ${relicId}`,
        details: { relicId }
      });
    }
    const cost = Math.max(1, Math.round(relic.cost * (1 - talentDiscount(this.talents))));
    if (this.currency < cost) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Currency",
        message: `Relic ${relic.id} costs ${cost}, you have ${this.currency}`,
        details: { relicId: relic.id, cost, currency: this.currency }
      });
    }
    this.currency -= cost;
    this.relics.set(relic.slot, relic.id);
    if (!this.relicLevels.has(relic.slot)) this.relicLevels.set(relic.slot, 1);
    if (relic.bonusMaxMana > 0) {
      this.maxMana += relic.bonusMaxMana;
    }
    this.log.push(`equip relic ${relic.id} [${relic.slot}] (-${cost} coins)`);
    return relic;
  }

  get badgesEarned(): readonly string[] {
    return [...this.badges];
  }

  private badgeDamageBonus(): number {
    return this.badges.size * this.config.achievementDamageBonus;
  }

  private checkEnd(): void {
    const embargo = this.combat.status["embargo"] ?? 0;
    if (embargo >= 4) { this.awardBadge("ACH-EMBARGO-04"); }
    this.minHpThisGame = Math.min(this.minHpThisGame, this.combat.hp);
    if (this.combat.enemyHp <= 0) {
      this.awardBadge("ACH-WIN-01");
      if (this.minHpThisGame <= this.config.startingHp - 10) { this.awardBadge("ACH-COMEBACK"); }
      this.gameStatus = "won";
      this.tickQuestStat("win");
      this.grantHeroExp(this.config.heroExpPerWin);
      if (this.faction !== null) {
        this.factionWins += 1;
        if (this.factionWins >= 3) { this.awardBadge("ACH-FANG-03"); }
      }
      this.combat.hp += relicTotals(this.relics, this.relicLevels).healOnWin;
      this.log.push("勝利：敵方 HP 已歸零");
    } else if (embargo >= this.config.embargoWinThreshold) {
      this.awardBadge("ACH-WIN-01");
      if (this.minHpThisGame <= this.config.startingHp - 10) { this.awardBadge("ACH-COMEBACK"); }
      this.gameStatus = "won";
      this.tickQuestStat("win");
      this.grantHeroExp(this.config.heroExpPerWin);
      if (this.faction !== null) {
        this.factionWins += 1;
        if (this.factionWins >= 3) { this.awardBadge("ACH-FANG-03"); }
      }
      this.combat.hp += relicTotals(this.relics, this.relicLevels).healOnWin;
      this.log.push(`勝利：通訊中斷（敵方封緘 ${embargo} 張達標）`);
    } else if (this.combat.hp <= 0) {
      this.gameStatus = "lost";
      this.log.push("敗北：我方 HP 已歸零");
    } else if (this.imbalance >= this.config.imbalanceLose) {
      this.gameStatus = "lost";
      this.log.push(`敗北：系統崩潰（失衡 ${this.imbalance.toFixed(2)} 達 1.00）`);
    } else if (this.entropy <= this.config.entropyWin) {
      this.awardBadge("ACH-WIN-01");
      if (this.minHpThisGame <= this.config.startingHp - 10) { this.awardBadge("ACH-COMEBACK"); }
      this.gameStatus = "won";
      this.tickQuestStat("win");
      this.grantHeroExp(this.config.heroExpPerWin);
      if (this.faction !== null) {
        this.factionWins += 1;
        if (this.factionWins >= 3) { this.awardBadge("ACH-FANG-03"); }
      }
      this.combat.hp += relicTotals(this.relics, this.relicLevels).healOnWin;
      this.log.push(`勝利：熵減淨化（熵值 ${this.entropy} 達 ${this.config.entropyWin}）`);
    }
  }

  attackEnemy(amount: number): string[] {
    if (this.gameStatus !== "in_progress") {
      return [];
    }
    amount += this.badgeDamageBonus() + relicTotals(this.relics, this.relicLevels).bonusDamage + (this.heroClass?.damageBonus ?? 0) + (this.faction !== null && this.fieldColor === this.faction.color ? 1 : 0);
    const shieldAbsorbed = Math.min(this.combat.enemyArmor, amount);
    this.combat.enemyArmor -= shieldAbsorbed;
    const afterShield = amount - shieldAbsorbed;
    const absorbed = Math.min(this.combat.armor, afterShield);
    this.combat.armor -= absorbed;
    const through = afterShield - absorbed;
    this.combat.enemyHp -= through;
    this.combat.damageDealt += through;
    this.tickQuestStat("damage", through);
    const notes = through > 0 ? [`對敵方造成 ${through} 傷害（護甲吸收 ${absorbed}）`] : [`護甲完全吸收 ${absorbed} 傷害`];
    this.log.push(...notes);
    this.checkEnd();
    return notes;
  }

  startTurn(): ChoiceGateId {
    if (this.gameStatus !== "in_progress") {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Game Over",
        message: `Game is already ${this.gameStatus}`,
        details: { status: this.gameStatus }
      });
    }
    if (this.config.maxTurns > 0 && this.turn + 1 > this.config.maxTurns) {
      if (this.combat.hp > this.combat.enemyHp) {
        this.gameStatus = "won";
      this.tickQuestStat("win");
      this.grantHeroExp(this.config.heroExpPerWin);
      if (this.faction !== null) {
        this.factionWins += 1;
        if (this.factionWins >= 3) { this.awardBadge("ACH-FANG-03"); }
      }
      this.combat.hp += relicTotals(this.relics, this.relicLevels).healOnWin;
        this.log.push(`\u56de\u5408\u4e0a\u9650\uff1aHP ${this.combat.hp} > \u6575\u65b9 ${this.combat.enemyHp}\uff0c\u52dd\u5229`);
      } else {
        this.gameStatus = "lost";
        this.log.push(`\u56de\u5408\u4e0a\u9650\uff1aHP ${this.combat.hp} <= \u6575\u65b9 ${this.combat.enemyHp}\uff0c\u6557\u5317`);
      }
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Game Over",
        message: `Turn limit ${this.config.maxTurns} reached, game ${this.gameStatus} (HP ${this.combat.hp} vs ${this.combat.enemyHp})`,
        details: { status: this.gameStatus, maxTurns: this.config.maxTurns }
      });
    }
    this.turn += 1;
    this.phaseIndex = 0;
      this.maxMana = Math.min(Math.max(this.turn, this.startingManaRef), this.maxManaCap + relicTotals(this.relics, this.relicLevels).bonusMaxMana);
    this.mana = this.maxMana + this.bankedMana;
    this.bankedMana = 0;
    this.armorReset();
    this.combat.armor += relicTotals(this.relics, this.relicLevels).bonusArmor;
    if (this.config.foresightEnabled && this.deck.length > 0) {
      const top = this.deck[this.deck.length - 1];
      if (top !== undefined) this.log.push("\u9810\u77e5\uff1a\u724c\u5eab\u9802\u5c64\u70ba " + top);
    }
    if (this.combat.hp >= this.config.sanctumHpThreshold) {
      this.mana += this.config.sanctumManaBonus;
      this.log.push("\u8056\u57df\u795d\u798f\uff1aHP " + this.combat.hp + "\uff0c\u6cd5\u529b +" + this.config.sanctumManaBonus);
    }
    if (this.enemyIntent >= this.config.mirrorIntentThreshold) {
      const mirrorArmor = Math.floor(this.enemyIntent / 2);
      this.combat.armor += mirrorArmor;
      this.log.push("\u93e1\u50cf\u8b77\u76fe\uff1a\u654d\u65b9\u610f\u5716 " + this.enemyIntent + "\uff0c\u8b77\u7532 +" + mirrorArmor);
    }
    this.envDiscountUsed = false;
    this.cardsPlayedThisTurn = 0;
    this.pendingSurge = 0;
    this.pendingChain = 0;
    this.pendingBloom = 0;
    this.pendingTide = 0;
    this.pendingMirror = 0;
    this.pendingRadiance = 0;
    this.pendingBlessing = 0;
    if (this.pendingBurn > 0) {
      this.combat.enemyHp -= this.pendingBurn;
      this.combat.damageDealt += this.pendingBurn;
      this.tickQuestStat("damage", this.pendingBurn);
      this.log.push(`燃燒爆發：對敵方造成 ${this.pendingBurn} 傷害`);
      this.pendingBurn = 0;
      this.checkEnd();
    }
    const gates = buildTurnTimeline(this.turn, this.config.enemyTurnEnabled);
    this.timeline.push(...gates);
    validateTimeline(this.timeline);
    const phase = gates[0];
    if (phase === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Empty Timeline",
        message: `Turn ${this.turn} produced no phase gates`,
        details: { turn: this.turn }
      });
    }
    this.stack.push(phase);
    this.drawCards(1);
    this.log.push(`第 ${this.turn} 回合開始：法力 ${this.mana}/${this.maxMana}，護甲重置，場域色 ${this.fieldColor}`);
    if (this.imbalance > 0) {
      const drain = Math.round(this.imbalance * 2);
      if (drain > 0) {
        this.combat.hp -= drain;
        this.combat.damageTaken += drain;
        this.log.push(`失衡侵蝕：扣除 ${drain} 生命（失衡 ${this.imbalance.toFixed(2)}）`);
        this.checkEnd();
      }
    }
    const frozenThisAttack = this.pendingFreeze > 0 && this.turn % this.enemyAttackEveryTurns === 0;
    if (frozenThisAttack) {
      this.pendingFreeze -= 1;
      this.log.push(`凍結生效：敵方本次攻擊被跳過（剩餘 ${this.pendingFreeze}）`);
    }
    if (!this.config.enemyTurnEnabled && this.turn % this.enemyAttackEveryTurns === 0 && !frozenThisAttack) {
      const raw = this.enemyAttackPower;
      const drained = Math.min(this.pendingManaDrain, raw);
      const afterDrain = raw - drained;
      const absorbedByReduce = Math.min(this.pendingDamageReduce, afterDrain);
      const embargo = this.combat.status["embargo"] ?? 0;
      const wardAbsorbed = Math.min(this.pendingWard, Math.max(0, afterDrain - this.pendingDamageReduce - embargo * this.config.cursePerEmbargo));
      if (wardAbsorbed > 0) {
        this.pendingWard -= wardAbsorbed;
      }
      let finalDamage = Math.max(0, afterDrain - this.pendingDamageReduce - embargo * this.config.cursePerEmbargo - wardAbsorbed);
      let veilBlocked = 0;
      if (this.pendingVeil > 0) {
        veilBlocked = Math.min(this.pendingVeil, finalDamage);
        this.pendingVeil -= veilBlocked;
        finalDamage -= veilBlocked;
      }
      const notes = enemyAttack(this.combat, finalDamage);
      if (wardAbsorbed > 0) {
        notes.push(`結界吸收 ${wardAbsorbed} 傷害（剩餘 ${this.pendingWard}）`);
      }
      if (drained > 0) {
        notes.push(`費用剝奪壓制敵方攻擊 -${drained}`);
      }
      if (absorbedByReduce > 0) {
        notes.push(`減傷吸收 ${absorbedByReduce} 傷害`);
      }
      this.pendingManaDrain = 0;
      this.pendingDamageReduce = 0;
      if (this.pendingThorns > 0) {
        this.combat.enemyHp -= this.pendingThorns;
        this.combat.damageDealt += this.pendingThorns;
        notes.push(`荊棘反擊：對敵方造成 ${this.pendingThorns} 傷害`);
        this.pendingThorns = 0;
        this.checkEnd();
      }
      if (this.pendingVolt > 0) {
        this.combat.enemyHp -= 1;
        this.combat.damageDealt += 1;
        this.pendingVolt -= 1;
        notes.push(`電壓反傷：敵方受到 1 點雷擊（剩餘 ${this.pendingVolt} 層）`);
        this.checkEnd();
      }
      if (this.pendingSpore > 0) {
        this.combat.enemyHp -= 1;
        this.combat.damageDealt += 1;
        this.pendingSpore -= 1;
        notes.push(`孢粉中毒：敵方受到 1 點毒傷（剩餘 ${this.pendingSpore} 層）`);
        this.checkEnd();
      }
      if (veilBlocked > 0) {
        notes.push(`幕障抵擋 ${veilBlocked} 傷害（剩餘 ${this.pendingVeil} 層）`);
      }
      this.log.push(...notes);
      this.checkEnd();
    }
    return phase.gateId;
  }

  private runEnemyPhase(): void {
    if (this.gameStatus !== "in_progress") {
      return;
    }
    for (const action of this.config.enemyActions) {
      const [key, rawVal] = action.split(":");
      const val = rawVal !== undefined ? Number(rawVal) : 1;
      if (key === "attack") {
        const frozenThisAttack = this.pendingFreeze > 0 && this.turn % this.enemyAttackEveryTurns === 0;
        if (frozenThisAttack) {
          this.pendingFreeze -= 1;
          this.log.push(`凍結生效：敵方本次攻擊被跳過（剩餘 ${this.pendingFreeze}）`);
        } else if (this.turn % this.enemyAttackEveryTurns === 0) {
          const embargo = this.combat.status["embargo"] ?? 0;
          const raw = this.enemyAttackPower;
          const drained = Math.min(this.pendingManaDrain, raw);
          const wardAbsorbed = Math.min(this.pendingWard, Math.max(0, raw - drained - this.pendingDamageReduce - embargo * this.config.cursePerEmbargo));
          if (wardAbsorbed > 0) {
            this.pendingWard -= wardAbsorbed;
          }
          let finalDamage = Math.max(0, raw - drained - this.pendingDamageReduce - embargo * this.config.cursePerEmbargo - wardAbsorbed);
          this.pendingManaDrain = 0;
          this.pendingDamageReduce = 0;
          let veilBlocked = 0;
          if (this.pendingVeil > 0) {
            veilBlocked = Math.min(this.pendingVeil, finalDamage);
            this.pendingVeil -= veilBlocked;
            finalDamage -= veilBlocked;
          }
          const notes = enemyAttack(this.combat, finalDamage);
          if (wardAbsorbed > 0) {
            notes.push(`結界吸收 ${wardAbsorbed} 傷害（剩餘 ${this.pendingWard}）`);
          }
          if (this.pendingThorns > 0) {
            this.combat.enemyHp -= this.pendingThorns;
            this.combat.damageDealt += this.pendingThorns;
            notes.push(`荊棘反擊：對敵方造成 ${this.pendingThorns} 傷害`);
            this.pendingThorns = 0;
            this.checkEnd();
          }
          if (this.pendingVolt > 0) {
            this.combat.enemyHp -= 1;
            this.combat.damageDealt += 1;
            this.pendingVolt -= 1;
            notes.push(`電壓反傷：敵方受到 1 點雷擊（剩餘 ${this.pendingVolt} 層）`);
            this.checkEnd();
          }
          if (this.pendingSpore > 0) {
            this.combat.enemyHp -= 1;
            this.combat.damageDealt += 1;
            this.pendingSpore -= 1;
            notes.push(`孢粉中毒：敵方受到 1 點毒傷（剩餘 ${this.pendingSpore} 層）`);
            this.checkEnd();
          }
          if (veilBlocked > 0) {
            notes.push(`幕障抵擋 ${veilBlocked} 傷害（剩餘 ${this.pendingVeil} 層）`);
          }
          this.log.push(...notes);
          this.checkEnd();
        }
      } else if (key === "heal_self" && Number.isFinite(val)) {
        this.combat.enemyHp += val;
        this.log.push("\u654d\u65b9\u81ea\u6cbb\uff1a+" + val + " HP\uff08\u73fe " + this.combat.enemyHp + "\uff09");
      } else if (key === "buff_attack" && Number.isFinite(val)) {
        this.enemyAttackPower += val;
        this.log.push("\u654d\u65b9\u589e\u50b7\uff1a\u653b\u64ca +" + val + "\uff08\u73fe " + this.enemyAttackPower + "\uff09");
      } else if (key === "drain_mana" && Number.isFinite(val)) {
        const drained = Math.min(this.mana, val);
        this.mana -= drained;
        this.log.push("敍方奪法：-" + drained + " 法力（現 " + this.mana + "）");
      } else if (key === "shield" && Number.isFinite(val)) {
        this.combat.enemyArmor += val;
        this.log.push("敍方護盾：+" + val + "（現 " + this.combat.enemyArmor + "）");
      }
    }
  }

  private armorReset(): void {
    this.combat.armor = 0;
    this.combat.enemyArmor = 0;
  }

  private drawCards(count: number): void {
    for (let i = 0; i < count; i += 1) {
      const card = this.deck.pop();
      if (card === undefined) {
        if (this.discard.length > 0) {
          this.deck.push(...shuffle(this.discard, this.turn * 31 + i));
          this.discard.length = 0;
          this.log.push("牌庫已空，洗入棄牌堆");
          const next = this.deck.pop();
          if (next !== undefined) {
            this.hand.push(next);
            this.tickQuestStat("draw");
            this.log.push(`抽到 ${next}`);
          }
        } else {
          this.log.push("牌庫枯竭判負：無牌可抽");
          this.gameStatus = "lost";
        }
      } else {
        this.hand.push(card);
        this.tickQuestStat("draw");
        this.log.push(`抽到 ${card}`);
      }
    }
  }

  advancePhase(): ChoiceGateId | undefined {
    if (this.gameStatus !== "in_progress") {
      return undefined;
    }
    const next = this.effectivePhases[this.phaseIndex + 1];
    if (next === undefined) {
      return undefined;
    }
    this.phaseIndex += 1;
    const gates = buildTurnTimeline(this.turn, this.config.enemyTurnEnabled);
    const phase = gates[this.phaseIndex];
    if (phase === undefined) {
      return undefined;
    }
    const top = this.stack.at(-1);
    if (top !== undefined && top.gateId !== phase.parentGateId) {
      this.stack.pop();
    }
    this.stack.push(phase);
    if (next === "ENEMY") {
      this.runEnemyPhase();
    }
    if (next === "END") {
      this.checkEnd();
    }
    return phase.gateId;
  }

  playCard(cardId: string, choiceSequences: readonly number[]): ChoiceGateId[] {
    if (this.gameStatus !== "in_progress") {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Game Over",
        message: `Game is already ${this.gameStatus}`,
        details: { status: this.gameStatus }
      });
    }
    if (this.currentPhase !== "MAIN") {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Wrong Phase",
        message: `Cards can only be played during the MAIN phase, current phase: ${this.currentPhase ?? "none"}`,
        details: { turn: this.turn, phase: this.currentPhase ?? null }
      });
    }
    const def = findCardDefAny(cardId);
    if (def === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Unknown Card",
        message: `Unknown card: ${cardId}`,
        details: { cardId }
      });
    }
    const handIndex = this.hand.findIndex((c) => c === def.cardId);
    if (handIndex === -1) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Card Not In Hand",
        message: `Card ${def.cardId} is not in hand (hand: ${this.hand.join(", ") || "empty"})`,
        details: { cardId: def.cardId, hand: [...this.hand] }
      });
    }
    const envDiscount = this.turn % this.config.aetherRainEveryTurns === 0 && !this.envDiscountUsed ? 1 : 0;
    let colorBonus = def.color !== undefined && def.color === this.fieldColor ? 1 : 0;
    if (colorBonus > 0 && this.turn % this.config.fieldPulseEvery === 0) {
      colorBonus = 2;
      this.log.push("\u5834\u5730\u8108\u52d5\uff1a\u540c\u8272\u52a0\u6210 +2");
    }
    const profLevel = this.proficiencyOf(def.cardId).level;
    const profBonus = profLevel * this.config.proficiencyBonusPerLevel;
    if (def.color !== undefined && def.color === this.lastColor) {
      this.chainCount += 1;
    } else {
      this.chainCount = def.color !== undefined ? 1 : 0;
    }
    this.lastColor = def.color ?? null;
    const chainBonus = Math.min(Math.max(this.chainCount - 1, 0), this.config.resonanceMaxChain - 1);
    if (chainBonus > 0) {
      this.log.push("共鳴鏈 x" + this.chainCount + "：效果 +" + chainBonus);
    }
    const evolveBonus = profLevel >= this.config.proficiencyMaxLevel ? 1 : 0;
    let effectiveCost = Math.max(0, def.cost - envDiscount);
    for (const [a, b] of this.config.bondPairs) {
      if (this.hand.includes(a) && this.hand.includes(b) && (def.cardId === a || def.cardId === b)) {
        effectiveCost = Math.max(0, effectiveCost - 1);
        this.log.push("\u7d81\u7d46\u7d44\u5408\uff1a" + a + "+" + b + "\uff0c\u8cbb\u7528 -1");
        break;
      }
    }
    if (this.whispered.has(def.cardId)) {
      effectiveCost = 0;
    }
    if (this.pendingChain > 0) {
      effectiveCost = Math.max(0, effectiveCost - 1);
      this.pendingChain -= 1;
      this.log.push(`連鎖折扣：本張費用 -1（剩餘 ${this.pendingChain}）`);
    }
    if (effectiveCost > this.mana) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Mana",
        message: `Card ${def.cardId} costs ${def.cost}, current mana: ${this.mana}`,
        details: { cardId: def.cardId, cost: def.cost, mana: this.mana }
      });
    }

    const tree = buildCardChoiceTree(def, this.turn);
    const gates = tree.map((node) => node.gate);
    const errors = validateChoiceTree(gates);
    const first = errors[0];
    if (first !== undefined) {
      throw first;
    }
    if (detectChoiceCycle(gates) !== null) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeCycle,
        title: "Card Choice Cycle Detected",
        message: `Card ${def.cardId} choice tree contains a cycle`,
        details: { cardId: def.cardId, turn: this.turn }
      });
    }

    const bySequence = new Map<number, (typeof tree)[number]>();
    for (const node of tree) {
      bySequence.set(parseChoiceGateId(node.gate.gateId).sequence, node);
    }

    const played: ChoiceGateId[] = [];
    let pendingOverload = 0;
    for (const sequence of choiceSequences) {
      const node = bySequence.get(sequence);
      if (node === undefined) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeUnknownChild,
          title: "Unknown Choice",
          message: `Card ${def.cardId} has no choice ${sequence} on turn ${this.turn}`,
          details: { cardId: def.cardId, turn: this.turn, sequence }
        });
      }
      const previous = played.length > 0 ? bySequence.get(choiceSequences[played.length - 1] ?? -1) : undefined;
      if (previous !== undefined && node.gate.parentGateId !== previous.gate.gateId) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeInconsistentLink,
          title: "Choice Path Not Connected",
          message: `Choice ${sequence} is not a child of choice ${choiceSequences[played.length - 1]}`,
          details: { cardId: def.cardId, sequence, parentSequence: choiceSequences[played.length - 1] }
        });
      }
      if (played.length === 0 && node.gate.parentGateId !== undefined) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeInconsistentLink,
          title: "Choice Path Must Start At Root",
          message: `First choice must be a root choice of card ${def.cardId}`,
          details: { cardId: def.cardId, sequence }
        });
      }
      this.stack.push(node.gate);
      played.push(node.gate.gateId);
      this.playedGateIds.push(node.gate.gateId);
      const notes: string[] = [];
      if (colorBonus > 0) {
        notes.push(`場域同色（${this.fieldColor}）：效果數值 +1`);
      }
      for (const token of parseEffect(node.effect)) {
        if (colorBonus > 0) {
          token.value = token.value + 1;
        }
        if (profBonus > 0) {
          token.value = token.value + profBonus;
        }
        if (token.value > 0 && token.key !== "embargo" && token.key !== "entropy") {
          token.value = token.value + chainBonus + evolveBonus;
        }
        if (def.cardId.startsWith("DC05-") && def.color !== undefined && def.color === this.fieldColor && (token.key === "damage" || token.key === "piercing")) {
          token.value += 1; // 主神場地共鳴 +1
          notes.push("主神場地共鳴：效果 +1");
        }
        if (token.key === "damage") {
          notes.push(...this.attackEnemy(token.value));
        } else if (token.key === "piercing") {
          this.combat.enemyHp -= token.value + this.badgeDamageBonus();
          this.combat.damageDealt += token.value;
          this.tickQuestStat("damage", token.value);
          notes.push(`貫穿 ${token.value} 傷害（無視護甲）`);
        } else if (token.key === "armor") {
          this.combat.armor += token.value;
          notes.push(`獲得 ${token.value} 護甲`);
        } else if (token.key === "draw") {
          this.drawCards(token.value);
          notes.push(`抽 ${token.value} 張牌`);
        } else if (token.key === "mana") {
          this.mana = Math.min(this.mana + token.value, this.maxMana);
          notes.push(`法力 +${token.value}（現 ${this.mana}/${this.maxMana}）`);
        } else if (token.key === "heal") {
          this.combat.hp += token.value;
          notes.push(`回復 ${token.value} 生命`);
        } else if (token.key === "embargo") {
          this.combat.status["embargo"] = (this.combat.status["embargo"] ?? 0) + token.value;
          this.tickQuestStat("embargo", token.value);
          notes.push(`封緘敵方 ${token.value} 張（累計 ${this.combat.status["embargo"]}）`);
        } else if (token.key === "lockout_win") {
          const embargo = this.combat.status["embargo"] ?? 0;
          if (embargo >= token.value) {
            notes.push(`通訊中斷：封緘 ${embargo} >= ${token.value}，直接勝出`);
          } else {
            notes.push(`封緘不足（${embargo}/${token.value}），未觸發勝利`);
          }
        } else if (token.key === "damage_reduce") {
          this.pendingDamageReduce += token.value;
          notes.push(`本回合減傷 +${token.value}`);
        } else if (token.key === "mana_drain") {
          this.pendingManaDrain += token.value;
          notes.push(`費用剝奪：下次敵方攻擊 -${token.value}`);
        } else if (token.key === "event_trigger") {
          this.eventTriggers += token.value;
          notes.push(`事件觸發 +${token.value}（累計 ${this.eventTriggers}）`);
        } else if (token.key === "imbalance") {
          this.imbalance = Math.min(1, this.imbalance + token.value);
          notes.push(`失衡 +${token.value}（現 ${this.imbalance.toFixed(2)}）`);
        } else if (token.key === "remedy") {
          this.imbalance = Math.max(0, this.imbalance - token.value);
          notes.push(`解決：失衡 -${token.value}（現 ${this.imbalance.toFixed(2)}）`);
        } else if (token.key === "entropy") {
          this.entropy += token.value;
          notes.push(`熵值 ${token.value >= 0 ? "+" : ""}${token.value}（現 ${this.entropy}）`);
        } else if (token.key === "damage_self") {
          this.combat.hp -= token.value;
          this.combat.damageTaken += token.value;
          notes.push(`自身受到 ${token.value} 傷害`);
        } else if (token.key === "recycle") {
          for (let i = 0; i < token.value; i += 1) {
            const c = this.discard.pop();
            if (c === undefined) {
              break;
            }
            this.hand.push(c);
            notes.push(`回收 ${c} 回手牌`);
          }
        } else if (token.key === "overload") {
          pendingOverload += token.value;
          notes.push(`過載充能 ${token.value}（法力歸零時引爆）`);
        } else if (token.key === "lifesteal") {
          this.combat.hp += token.value;
          notes.push(`吸血：回復 ${token.value} 生命`);
        } else if (token.key === "thorns") {
          this.pendingThorns += token.value;
          notes.push(`荊棘：下次敵方攻擊反彈 ${token.value} 傷害`);
        } else if (token.key === "combo") {
          if (this.cardsPlayedThisTurn >= 1) {
            notes.push(...this.attackEnemy(token.value));
            this.tickQuestStat("damage", token.value);
            notes.push(`連擊觸發：額外 ${token.value} 傷害`);
          } else {
            notes.push("連擊未觸發（本回合首張卡）");
          }
        } else if (token.key === "shatter") {
          const shield = this.combat.enemyArmor;
          this.combat.enemyArmor = Math.max(0, shield - token.value);
          const overflow = Math.max(0, token.value - shield);
          if (overflow > 0) {
            this.combat.enemyHp -= overflow + this.badgeDamageBonus();
            this.combat.damageDealt += overflow;
            this.tickQuestStat("damage", overflow);
            notes.push(`碎甲 ${token.value}：護盾全破，溢出 ${overflow} 傷害直擊敵方`);
          } else {
            notes.push(`碎甲 ${token.value}：破除敵方護盾 ${shield}`);
          }
        } else if (token.key === "execute") {
          const threshold = token.value;
          const pct = this.combat.enemyHp / Math.max(1, this.combat.maxEnemyHp);
          if (pct <= threshold) {
            const dealt = this.combat.enemyHp;
            this.combat.enemyHp = 0;
            this.combat.damageDealt += dealt;
            this.tickQuestStat("damage", dealt);
            notes.push(`斬殺觸發：敵方血量 ${Math.round(pct * 100)}% 低於門檻，直接擊殺（${dealt} 傷害）`);
            this.checkEnd();
          } else {
            notes.push(`斬殺未觸發（敵方血量 ${Math.round(pct * 100)}% > ${Math.round(threshold * 100)}%）`);
          }
        } else if (token.key === "burn") {
          this.pendingBurn += token.value;
          notes.push(`點燃：累積燃燒 ${this.pendingBurn}（下回合開始時爆發）`);
        } else if (token.key === "ward") {
          this.pendingWard += token.value;
          notes.push(`結界：累積抵擋 ${this.pendingWard}（優先於護甲吸收）`);
        } else if (token.key === "freeze") {
          this.pendingFreeze += token.value;
          notes.push(`凍結：敵方跳過 ${this.pendingFreeze} 次攻擊`);
        } else if (token.key === "chill") {
          this.enemyAttackPower = Math.max(1, this.enemyAttackPower - token.value);
          notes.push(`寒蝕：敵方攻擊力 -${token.value}（現 ${this.enemyAttackPower}）`);
        } else if (token.key === "volt") {
          this.pendingVolt += token.value;
          notes.push(`電壓：累積 ${this.pendingVolt} 層（敵方攻擊時反傷 1 層並消耗）`);
        } else if (token.key === "surge") {
          this.pendingSurge += token.value;
          notes.push(`雷湧：本回合每打出 1 張卡額外造成 ${this.pendingSurge} 傷害`);
        } else if (token.key === "chain") {
          this.pendingChain += token.value;
          notes.push(`連鎖：下 ${this.pendingChain} 張抽到的牌費用 -1`);
        } else if (token.key === "bloom") {
          this.pendingBloom += token.value;
          notes.push(`繁花：本回合結束回復 ${this.pendingBloom} 生命`);
        } else if (token.key === "spore") {
          this.pendingSpore += token.value;
          notes.push(`孢粉：累積 ${this.pendingSpore} 層（敵方攻擊時中毒 1 層並消耗）`);
        } else if (token.key === "root") {
          this.pendingRoot += token.value;
          notes.push(`纏根：下 ${this.pendingRoot} 張牌各抽 1 張`);
        } else if (token.key === "tide") {
          this.pendingTide += token.value;
          notes.push(`潮汐：本回合結束每層抽 1 張牌（累積 ${this.pendingTide} 層）`);
        } else if (token.key === "mirror") {
          this.pendingMirror += token.value;
          notes.push(`鏡映：本回合每打出 1 張牌額外造成 1 點鏡傷（累積 ${this.pendingMirror} 層）`);
        } else if (token.key === "radiance") {
          this.pendingRadiance += token.value;
          notes.push(`聖輝：累積 ${this.pendingRadiance} 層（本回合結束對敵方造成同等傷害並清零）`);
        } else if (token.key === "blessing") {
          this.pendingBlessing += token.value;
          notes.push(`祝福：累積 ${this.pendingBlessing} 層（本回合結束回復同等生命並清零）`);
        } else if (token.key === "judgment") {
          const stacks = this.pendingRadiance;
          if (stacks > 0) {
            const bonus = stacks * 2 * token.value;
            notes.push(...this.attackEnemy(bonus));
            notes.push(`神罰：消耗 ${stacks} 層聖輝，額外造成 ${bonus} 傷害`);
            this.pendingRadiance = 0;
          } else {
            notes.push("神罰：沒有聖輝層可消耗，無額外傷害");
          }
        } else if (token.key === "veil") {
          this.pendingVeil += token.value;
          notes.push(`幕障：累積 ${this.pendingVeil} 層（敵方攻擊時每層抵擋 1 點傷害並消耗）`);
        }
      }
      this.log.push(`${def.name}・${node.label}：${notes.join("；")}`);
    }

    this.hand.splice(handIndex, 1);
    this.discard.push(def.cardId);
    this.cardsPlayedThisTurn += 1;
    if (envDiscount > 0) {
      this.envDiscountUsed = true;
      this.log.push(`資料雨：本回合首張卡費用 -${envDiscount}`);
    }
    if (colorBonus > 0) {
      this.log.push(`場域同色加成已套用（${this.fieldColor}）`);
    }
    if (this.pendingSurge > 0) {
      const surgeNotes = this.attackEnemy(this.pendingSurge);
      this.tickQuestStat("damage", this.pendingSurge);
      this.log.push(...surgeNotes);
      this.log.push(`雷湧觸發：本張卡額外造成 ${this.pendingSurge} 傷害`);
    }
    if (this.pendingMirror > 0) {
      const mirrorNotes = this.attackEnemy(1);
      this.tickQuestStat("damage", 1);
      this.log.push(...mirrorNotes);
      this.pendingMirror -= 1;
      this.log.push(`鏡映反射：本張卡額外造成 1 點鏡傷（剩餘 ${this.pendingMirror} 層）`);
    }
    if (this.pendingRoot > 0) {
      this.pendingRoot -= 1;
      this.drawCards(1);
      this.log.push(`纏根抽牌：抽 1 張（剩餘 ${this.pendingRoot}）`);
    }
    this.mana -= effectiveCost;
    if (pendingOverload > 0 && this.mana === 0) {
      {
        const dealt = this.attackEnemy(pendingOverload);
        this.tickQuestStat("damage", pendingOverload);
        this.log.push(...dealt);
        this.log.push(`過載引爆：對敵方造成 ${pendingOverload} 傷害`);
      }
    }
    this.lastPlay = { cardId: def.cardId, cost: effectiveCost };
    this.recordUse(def.cardId);
    this.checkEnd();
    this.tickQuestStat("play");
    if (def.cardId.startsWith("DC05-")) {
      const godFaction = FACTIONS.find((f) => f.heroGodId === def.cardId);
      if (godFaction !== undefined) {
        this.log.push("【" + def.name + "】" + godFaction.summonQuote);
      }
    }
    return played;
  }

  private proficiencyColorMultiplier(cardId: string): number {
    const mult = this.config.proficiencyMemoryColorMultiplier;
    if (mult <= 1) {
      return 1;
    }
    const rec = spiritRecommendLoadout();
    if (rec === null || rec.factionId === null) {
      return 1;
    }
    const color = findFaction(rec.factionId)?.color;
    if (color === undefined) {
      return 1;
    }
    return findCardDefAny(cardId)?.color === color ? mult : 1;
  }

  private recordUse(cardId: string): void {
    const entry = this.proficiencies.get(cardId) ?? { uses: 0, level: 0 };
    entry.uses += this.proficiencyColorMultiplier(cardId);
    const maxLevel = Math.min(this.config.proficiencyMaxLevel, this.config.proficiencyRankThresholds.length);
    const newLevel = this.config.proficiencyRankThresholds.filter((t) => entry.uses >= t).length;
    while (entry.level < maxLevel && entry.level < newLevel) {
      entry.level += 1;
      this.log.push(`\\u5361\\u724c\\u6649\\u7d1a\\uff1a${cardId} \\u2192 ${proficiencyRankName(entry.level)}(${entry.level})`);
    }
    this.proficiencies.set(cardId, entry);
  }

  availableExpeditions(): readonly ExpeditionDef[] {
    return buildExpeditions(this.config);
  }

  get enemyIntent(): number {
    if (this.gameStatus !== "in_progress") {
      return 0;
    }
    const nextTurn = this.turn + 1;
    if (nextTurn % this.enemyAttackEveryTurns !== 0) {
      return 0;
    }
    return Math.max(0, this.enemyAttackPower - this.pendingManaDrain - this.pendingDamageReduce);
  }

  get expedition(): { id: string; cardId: string; turnsLeft: number } | null {
    if (this.activeExpedition === null) {
      return null;
    }
    return { id: this.activeExpedition.def.id, cardId: this.activeExpedition.cardId, turnsLeft: this.activeExpedition.turnsLeft };
  }

  startExpedition(expeditionId: string, cardId: string): ExpeditionDef {
    const def = this.availableExpeditions().find((d) => d.id === expeditionId.trim().toUpperCase());
    if (def === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Unknown Expedition",
        message: `Unknown expedition: ${expeditionId}`,
        details: { expeditionId }
      });
    }
    const id = cardId.trim().toUpperCase();
    if (findCardDefAny(id) === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Unknown Card",
        message: `Unknown card: ${cardId}`,
        details: { cardId }
      });
    }
    if (!this.collection.includes(id)) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Card Not Owned",
        message: `Card ${id} is not in the collection`,
        details: { cardId: id }
      });
    }
    const prof = this.proficiencyOf(id);
    if (prof.level < def.requiredRank) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Proficiency Too Low",
        message: `Expedition ${def.id} requires rank level ${def.requiredRank} (${proficiencyRankName(def.requiredRank)}), card ${id} is level ${prof.level} (${proficiencyRankName(prof.level)})`,
        details: { expeditionId: def.id, cardId: id, requiredRank: def.requiredRank, level: prof.level }
      });
    }
    if (this.activeExpedition !== null) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Expedition In Progress",
        message: `Expedition ${this.activeExpedition.def.id} is still in progress`,
        details: { active: this.activeExpedition.def.id }
      });
    }
    this.activeExpedition = { def, cardId: id, turnsLeft: def.turns };
    this.log.push(`\u51fa\u5f81\u958b\u59cb\uff1a${def.name}（${def.id}）\u3001\u6d3e\u9063 ${id}\uff08${proficiencyRankName(prof.level)}\uff09\uff0c\u9810\u8a08 ${def.turns} \u56de\u5408`);
    return def;
  }

  private tickExpedition(): void {
    if (this.activeExpedition === null) {
      return;
    }
    this.activeExpedition.turnsLeft -= 1;
    if (this.activeExpedition.turnsLeft <= 0) {
      const { def, cardId } = this.activeExpedition;
      this.activeExpedition = null;
      const mult = this.config.expeditionMemoryBonusMultiplier > 1 && this.memoryFactionBonusActive() ? this.config.expeditionMemoryBonusMultiplier : 1;
      const currencyGain = Math.round(def.reward.currency * mult);
      const shardGain = Math.round(def.reward.shards * mult);
      this.currency += currencyGain;
      this.shards += shardGain;
      this.grantHeroExp(Math.round(this.config.heroExpPerExpedition * mult));
      if (def.id === "EXP-04") {
        this.awardBadge("ACH-EXP-04");
      }
      if (def.id === "EXP-06") {
        this.awardBadge("ACH-EXP-06");
      }
      if (def.id === "EXP-07") {
        this.awardBadge("ACH-EXP-07");
      }
      if (def.id === "EXP-08") {
        this.awardBadge("ACH-EXP-08");
      }
      if (def.id === "EXP-09") {
        this.awardBadge("ACH-EXP-09");
      }
      if (def.id === "EXP-10") {
        this.awardBadge("ACH-EXP-10");
      }
      if (def.id === "EXP-11") {
        this.awardBadge("ACH-EXP-11");
      }
      if (def.id === "EXP-12") {
        this.awardBadge("ACH-EXP-12");
      }
      this.log.push(`出征完成：${def.name} 由 ${cardId} 帶回，+${currencyGain}萬能幣，+${shardGain}碎片` + (mult > 1 ? " (記憶加成 x" + mult + ")" : ""));
      const rewardCardId = def.reward.card === "FACTION_GOD" ? (this.faction?.heroGodId ?? "DC05-001") : def.reward.card;
      if (rewardCardId !== undefined && !this.collection.includes(rewardCardId)) {
        this.collection.push(rewardCardId);
        this.shop = this.shop.filter((c) => c !== rewardCardId);
        this.checkCollectionAchievements();
        this.log.push(`\u51fa\u5f81\u734e\u52f5\u5361\uff1a${rewardCardId}`);
      }
    }
  }

  whisperCard(cardId: string): void {
    if (!this.config.whisperEnabled) {
      throw new ValidationError({ code: ValidationErrorCode.GateIdInvalid, title: "Whisper Disabled", message: "whisper is disabled in config" });
    }
    const id = cardId.trim().toUpperCase();
    const idx = this.discard.indexOf(id);
    if (idx === -1) {
      throw new ValidationError({ code: ValidationErrorCode.GateIdInvalid, title: "Not In Discard", message: "Card " + id + " is not in the discard pile", details: { cardId: id } });
    }
    if (this.whispered.has(id)) {
      throw new ValidationError({ code: ValidationErrorCode.GateIdInvalid, title: "Already Whispered", message: "Card " + id + " was already whispered this game", details: { cardId: id } });
    }
    this.discard.splice(idx, 1);
    this.hand.push(id);
    this.whispered.add(id);
    this.log.push("\u4f4e\u8a9e\uff1a" + id + " \u56de\u5230\u624b\u724c\uff08\u4e0b\u6b21\u514d\u8cbb\uff09");
  }

  rewind(): void {
    if (this.rewindsLeft <= 0) {
      throw new ValidationError({ code: ValidationErrorCode.GateIdInvalid, title: "No Rewind Left", message: "rewind already used this game" });
    }
    if (this.lastPlay === null) {
      throw new ValidationError({ code: ValidationErrorCode.GateIdInvalid, title: "Nothing To Rewind", message: "no card has been played yet" });
    }
    const { cardId, cost } = this.lastPlay;
    const lastGate = this.playedGateIds[this.playedGateIds.length - 1];
    if (lastGate !== undefined) {
      this.playedGateIds.pop();
      const sIdx = this.stack.map((g) => g.gateId).lastIndexOf(lastGate);
      if (sIdx >= 0) {
        this.stack.splice(sIdx, 1);
      }
    }
    const dIdx = this.discard.lastIndexOf(cardId);
    if (dIdx >= 0) {
      this.discard.splice(dIdx, 1);
    }
    this.hand.push(cardId);
    this.mana += cost;
    this.rewindsLeft -= 1;
    this.lastPlay = null;
    this.log.push("\u6642\u9593\u56de\u6eaf\uff1a" + cardId + " \u56de\u5230\u624b\u724c\uff0c\u9000\u6cd5\u529b " + cost);
  }

  private memoryShopDiscount(cardId: string): number {
    const d = this.config.shopMemoryFactionDiscount;
    if (d <= 0) {
      return 0;
    }
    const rec = spiritRecommendLoadout();
    if (rec === null || rec.factionId === null) {
      return 0;
    }
    const color = findFaction(rec.factionId)?.color;
    if (color === undefined) {
      return 0;
    }
    return findCardDefAny(cardId)?.color === color ? Math.min(d, 0.99) : 0;
  }

  buyCard(cardId: string): void {
    const def = findCardDefAny(cardId);
    if (def === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Unknown Card",
        message: `Unknown card: ${cardId}`,
        details: { cardId }
      });
    }
    const id = def.cardId;
    if (this.collection.includes(id)) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Already Owned",
        message: `Card ${id} is already in the collection`,
        details: { cardId: id }
      });
    }
    const price = Math.max(1, Math.round(priceOfCard(id) * (1 - talentDiscount(this.talents)) * (1 - this.memoryShopDiscount(id))));
    if (this.currency < price) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Currency",
        message: `Card ${id} costs ${price} 萬能幣, you have ${this.currency}`,
        details: { cardId: id, price, currency: this.currency }
      });
    }
    this.currency -= price;
    this.collection.push(id);
    this.shop = this.shop.filter((c) => c !== id);
    this.checkCollectionAchievements();
    this.log.push(`購買 ${def.name}（${id}，稀有度 ${def.rarity ?? "普通"}，元素 ${def.color ?? "無"}）：-${price} 萬能幣，現 ${this.currency}`);
  }

  synthesizeCard(cardId: string): void {
    const def = findCardDefAny(cardId);
    if (def === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Unknown Card",
        message: `Unknown card: ${cardId}`,
        details: { cardId }
      });
    }
    const id = def.cardId;
    if (this.collection.includes(id)) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Already Owned",
        message: `Card ${id} is already in the collection`,
        details: { cardId: id }
      });
    }
    const cost = shardCostOfCard(id);
    if (this.shards < cost) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Shards",
        message: `Card ${id} needs ${cost} 萬能卡牌碎片, you have ${this.shards}`,
        details: { cardId: id, cost, shards: this.shards }
      });
    }
    this.shards -= cost;
    this.collection.push(id);
    this.shop = this.shop.filter((c) => c !== id);
    this.checkCollectionAchievements();
    this.log.push(`合成 ${def.name}（${id}，稀有度 ${def.rarity ?? "普通"}，元素 ${def.color ?? "無"}）：-${cost} 碎片，現 ${this.shards}`);
  }

  get currentLevel(): number {
    return this.level;
  }

  completeLevel(): void {
    this.level += 1;
    this.combat.enemyHp += this.config.levelHpPerLevel;
    this.enemyAttackPower += this.config.levelAttackPerLevel;
    this.currency += LEVEL_REWARD.currency;
    this.shards += LEVEL_REWARD.shards;
    const rewardCard = ALL_CARDS.map((c) => c.cardId).find((id) => !this.collection.includes(id));
    if (rewardCard !== undefined) {
      this.collection.push(rewardCard);
      this.shop = this.shop.filter((c) => c !== rewardCard);
      this.checkCollectionAchievements();
      this.log.push(`引導通關獎勵：獲得卡牌 ${rewardCard}`);
    }
    this.log.push(`關卡完成：+${LEVEL_REWARD.currency} 萬能幣，+${LEVEL_REWARD.shards} 萬能卡牌碎片（現 ${this.currency} 幣 / ${this.shards} 碎片）`);
  }

  private readonly extraQuests: QuestDef[] = [];

  dailyQuests(daySeed: number): readonly QuestDef[] {
    const quests = dailyQuests(daySeed);
    for (const q of quests) {
      if (!this.extraQuests.some((x) => x.id === q.id)) {
        this.extraQuests.push(q);
      }
    }
    return quests;
  }

  availableQuests(): readonly QuestDef[] {
    return [...NEWBIE_QUESTS, ...this.extraQuests].filter((q) => !this.completedQuests.includes(q.id));
  }

  proficiencyRank(cardId: string): string {
    return proficiencyRankName(this.proficiencyOf(cardId).level);
  }

  proficiencyOf(cardId: string): { uses: number; level: number } {
    const normalized = cardId.trim().toUpperCase();
    return this.proficiencies.get(normalized) ?? { uses: 0, level: 0 };
  }

  get questsDone(): readonly string[] {
    return [...this.completedQuests];
  }

  completeQuest(questId: string): QuestDef {
    const quest = this.extraQuests.find((q) => q.id === questId.trim().toUpperCase()) ?? findQuest(questId);
    if (this.completedQuests.includes(quest.id)) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Quest Already Completed",
        message: `Quest ${quest.id} is already completed`,
        details: { questId: quest.id }
      });
    }
    this.grantQuest(quest, this.extraQuests.some((q) => q.id === quest.id));
    return quest;
  }

  private memoryFactionBonusActive(): boolean {
    const rec = spiritRecommendLoadout();
    return rec !== null && rec.factionId !== null && this.factionInfo !== null && this.factionInfo.id === rec.factionId;
  }

  private grantQuest(quest: QuestDef, fromDaily = false): void {
    this.completedQuests.push(quest.id);
    this.grantHeroExp(this.config.heroExpPerQuest);
    const mult = fromDaily && this.config.questMemoryBonusMultiplier > 1 && this.memoryFactionBonusActive() ? this.config.questMemoryBonusMultiplier : 1;
    if (quest.reward.cards !== undefined) {
      for (const cardId of quest.reward.cards) {
        if (!this.collection.includes(cardId)) {
          this.collection.push(cardId);
        }
      }
      this.checkCollectionAchievements();
      this.log.push(`任務完成【${quest.name}】：獲得新手牌組 ${quest.reward.cards.join(", ")}`);
    }
    if (quest.reward.currency !== undefined) {
      const currencyAmount = Math.round(quest.reward.currency * mult);
      this.currency += currencyAmount;
      this.log.push(`任務獎勵：+${currencyAmount} 萬能幣` + (mult > 1 ? " (記憶加成 x" + mult + ")" : ""));
    }
    if (quest.reward.shards !== undefined) {
      const shardAmount = Math.round(quest.reward.shards * mult);
      this.shards += shardAmount;
      this.log.push(`任務獎勵：+${shardAmount} 碎片` + (mult > 1 ? " (記憶加成 x" + mult + ")" : ""));
    }
  }

  private tickQuestStat(kind: QuestConditionKind, amount = 1): void {
    this.questStats[kind] += amount;
    for (const quest of this.extraQuests) {
      if (
        quest.condition !== undefined &&
        quest.condition.kind === kind &&
        !this.completedQuests.includes(quest.id) &&
        this.questStats[kind] >= quest.condition.target
      ) {
        this.grantQuest(quest, true);
        this.log.push(`daily quest auto-completed: ${quest.id}`);
      }
    }
  }

  questProgress(questId: string): { current: number; target: number; completed: boolean } | null {
    const id = questId.trim().toUpperCase();
    const quest = this.extraQuests.find((q) => q.id === id) ?? NEWBIE_QUESTS.find((q) => q.id === id);
    if (quest === undefined || quest.condition === undefined) {
      return null;
    }
    return {
      current: this.questStats[quest.condition.kind],
      target: quest.condition.target,
      completed: this.completedQuests.includes(quest.id)
    };
  }

  gachaPull(count = 1): string[] {
    if (!Number.isSafeInteger(count) || count <= 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Gacha Pull",
        message: `gacha count must be a positive integer, received: ${String(count)}`,
        details: { count }
      });
    }
    const cost = Math.max(1, Math.round(count * this.config.gachaCostPerPull * (1 - talentDiscount(this.talents))));
    const cardsPerPull = this.config.gachaCardsPerPull;
    if (this.currency < cost) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Currency",
        message: `gacha pull x${count} needs ${cost} 萬能幣, you have ${this.currency}`,
        details: { count, cost, currency: this.currency }
      });
    }
    const beforeCollection = new Set(this.collection);
    this.currency -= cost;
    const pulled: string[] = [];
    this.tickQuestStat("gacha", count);
    const pityIndex = RARITY_ORDER.indexOf(this.config.gachaPityRarity);
    const rarityOf = (id: string) => findCardDefAny(id)?.rarity ?? "\u666e\u901a";
    const memRec = spiritRecommendLoadout();
    const memColor = memRec !== null && memRec.factionId !== null ? findFaction(memRec.factionId)?.color : undefined;
    const weightBonus = memColor !== undefined && this.config.gachaMemoryFactionBonus > 0
      ? (def: OmniCardDef) => (def.color === memColor ? this.config.gachaMemoryFactionBonus : 0)
      : undefined;
    for (let p = 0; p < count; p += 1) {
      const batch: string[] = [];
      for (let i = 0; i < cardsPerPull; i += 1) {
        let x = (this.deckSeedValue * 7919 + this.pullCounter * 104729) >>> 0;
        this.pullCounter += 1;
        const rng = () => {
          x = (x * 1664525 + 1013904223) >>> 0;
          return x / 4294967296;
        };
        const rarity = pullRarity(rng, this.config);
        batch.push(pullCardId(rng, ALL_CARDS, rarity, weightBonus));
      }
      const bestIndex = Math.max(...batch.map((id) => RARITY_ORDER.indexOf(rarityOf(id) as never)));
      if (bestIndex < pityIndex && pityIndex >= 0) {
        let x = (this.deckSeedValue * 7919 + this.pullCounter * 104729) >>> 0;
        this.pullCounter += 1;
        const rng = () => {
          x = (x * 1664525 + 1013904223) >>> 0;
          return x / 4294967296;
        };
        batch[batch.length - 1] = pullCardIdAtLeast(rng, ALL_CARDS, this.config, this.config.gachaPityRarity, weightBonus);
        this.log.push("保底：本次十連至少至少" + this.config.gachaPityRarity + "以上");
      }
      for (const id of batch) {
        pulled.push(id);
        if (!this.collection.includes(id)) {
          this.collection.push(id);
        }
        this.log.push(`抽卡：${id} (${rarityOf(id)})`);
      }
    }
    this.checkCollectionAchievements();
    const seenNew = new Set<string>();
    let newCount = 0;
    for (const id of pulled) {
      if (!beforeCollection.has(id) && !seenNew.has(id)) {
        seenNew.add(id);
        newCount += 1;
      }
    }
    this.gachaHistory.unshift({ turn: this.turn, pulled: [...pulled], newCount, spent: cost });
    if (this.gachaHistory.length > 20) this.gachaHistory.length = 20;
    this.log.push(`抽卡 x${count} 完成：-${cost} 萬能幣，現 ${this.currency}`);
    return pulled;
  }

  purchaseOmniCoins(amount: number): void {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Purchase",
        message: `purchase amount must be a positive integer, received: ${String(amount)}`,
        details: { amount }
      });
    }
    this.currency += amount;
    this.log.push(`購買萬能幣：+${amount}（現 ${this.currency}）`);
  }

  refreshShop(seed?: number): void {
    this.shop = buildShop(ALL_CARDS.map((c) => c.cardId), this.collection, seed ?? this.turn * 17 + 5);
    this.log.push(`商店重新整理：${this.shop.length} 張未擁有卡牌上架`);
  }

  endTurn(): void {
    if (this.gameStatus !== "in_progress") {
      return;
    }
    while (this.phaseIndex < this.effectivePhases.length - 1) {
      this.advancePhase();
    }
    this.bankedMana = Math.min(this.config.bankedManaCap, Math.floor(this.mana * this.config.bankedManaRatio));
    this.tickExpedition();
    while (this.hand.length > this.config.handLimit) {
      const c = this.hand.pop();
      if (c !== undefined) {
        this.discard.push(c);
        this.log.push(`手牌超過上限 ${this.config.handLimit}，棄置 ${c}`);
      }
    }
    if (this.pendingBloom > 0) {
      this.combat.hp += this.pendingBloom;
      this.log.push(`繁花綻放：回復 ${this.pendingBloom} 生命（現 ${this.combat.hp} HP）`);
      this.pendingBloom = 0;
    }
    if (this.pendingTide > 0) {
      this.drawCards(this.pendingTide);
      this.log.push(`潮汐退去：抽 ${this.pendingTide} 張牌`);
      this.pendingTide = 0;
    }
    if (this.pendingRadiance > 0) {
      this.combat.enemyHp -= this.pendingRadiance;
      this.combat.damageDealt += this.pendingRadiance;
      this.tickQuestStat("damage", this.pendingRadiance);
      this.log.push(`聖輝爆發：對敵方造成 ${this.pendingRadiance} 傷害`);
      this.pendingRadiance = 0;
    }
    if (this.pendingBlessing > 0) {
      this.combat.hp += this.pendingBlessing;
      this.log.push(`祝福降臨：回復 ${this.pendingBlessing} 生命（現 ${this.combat.hp} HP）`);
      this.pendingBlessing = 0;
    }
    this.log.push(`第 ${this.turn} 回合結束`);
  }

  peekChoice(): ChoiceGate | undefined {
    return this.stack.at(-1);
  }

  resolveTopChoice(): ChoiceGate | undefined {
    return this.stack.pop();
  }

  toJSON(): Record<string, unknown> {
    return {
      version: 1,
      config: this.config,
      turn: this.turn,
      level: this.level,
      phaseIndex: this.phaseIndex,
      mana: this.mana,
      maxMana: this.maxMana,
      maxManaCap: this.maxManaCap,
      stack: this.stack,
      timeline: this.timeline,
      playedGateIds: this.playedGateIds,
      combat: this.combat,
      deck: this.deck,
      hand: this.hand,
      discard: this.discard,
      log: this.log,
      gameStatus: this.gameStatus,
      collection: this.collection,
      currency: this.currency,
      shards: this.shards,
      shop: this.shop,
      completedQuests: this.completedQuests,
      questStats: { ...this.questStats },
      gachaHistory: this.gachaHistory.map((e) => ({ ...e, pulled: [...e.pulled] })),
      heroLevel: this.heroLevel,
      heroExp: this.heroExp,
      talents: Object.fromEntries(this.talents),
      relics: Object.fromEntries(this.relics),
      relicLevels: Object.fromEntries(this.relicLevels),
      heroClass: this.heroClass?.id ?? null,
      faction: this.faction?.id ?? null,
      factionWins: this.factionWins,
      proficiencies: Object.fromEntries(this.proficiencies),
      expedition: this.expedition,
      activeExpedition: this.activeExpedition !== null ? { def: this.activeExpedition.def, cardId: this.activeExpedition.cardId, turnsLeft: this.activeExpedition.turnsLeft } : null,
      bankedMana: this.bankedMana,
      badges: [...this.badges],
      minHpThisGame: this.minHpThisGame,
      lastColor: this.lastColor,
      chainCount: this.chainCount,
      rewindsLeft: this.rewindsLeft,
      whispered: [...this.whispered],
      lastPlay: this.lastPlay,
      startingManaRef: this.startingManaRef,
      enemyAttackPower: this.enemyAttackPower,
      enemyAttackEveryTurns: this.enemyAttackEveryTurns,
      envDiscountUsed: this.envDiscountUsed,
      pendingManaDrain: this.pendingManaDrain,
      pendingDamageReduce: this.pendingDamageReduce,
      pendingWard: this.pendingWard,
      pendingFreeze: this.pendingFreeze,
      pendingVolt: this.pendingVolt,
      pendingSurge: this.pendingSurge,
      pendingChain: this.pendingChain,
      pendingBloom: this.pendingBloom,
      pendingSpore: this.pendingSpore,
      pendingRoot: this.pendingRoot,
      pendingTide: this.pendingTide,
      pendingMirror: this.pendingMirror,
      pendingVeil: this.pendingVeil,
      pendingRadiance: this.pendingRadiance,
      pendingBlessing: this.pendingBlessing
    };
  }

  static fromJSON(data: Record<string, unknown>): OmniCardGame {
    const cfg = data["config"] as GameConfig;
    const game = new OmniCardGame({ config: cfg });
    const num = (k: string, d = 0) => (typeof data[k] === "number" ? (data[k] as number) : d);
    game.turn = num("turn");
    game.level = num("level", 1);
    game.phaseIndex = num("phaseIndex", -1);
    game.mana = num("mana");
    game.maxMana = num("maxMana");
    game.maxManaCap = num("maxManaCap", 10);
    game.stack = (data["stack"] as ChoiceGate[]) ?? [];
    game.timeline = (data["timeline"] as ChoiceGate[]) ?? [];
    game.playedGateIds = (data["playedGateIds"] as ChoiceGateId[]) ?? [];
    game.combat = (data["combat"] as CombatState) ?? { hp: 30, enemyHp: 42, armor: 0, enemyArmor: 0, damageDealt: 0, damageTaken: 0, status: {} };
      if (typeof game.combat.maxEnemyHp !== "number" || game.combat.maxEnemyHp <= 0) {
        game.combat.maxEnemyHp = Math.max(1, game.combat.enemyHp);
      }
    game.deck = (data["deck"] as string[]) ?? [];
    game.hand = (data["hand"] as string[]) ?? [];
    game.discard = (data["discard"] as string[]) ?? [];
    game.log = (data["log"] as string[]) ?? [];
    game.gameStatus = (data["gameStatus"] as GameStatus) ?? "in_progress";
    game.collection = (data["collection"] as string[]) ?? [];
    game.currency = num("currency");
    game.shards = num("shards");
    game.shop = (data["shop"] as string[]) ?? [];
    game.completedQuests.push(...((data["completedQuests"] as string[]) ?? []));
    game.heroLevel = (data["heroLevel"] as number) ?? 1;
    game.heroExp = (data["heroExp"] as number) ?? 0;
    for (const [k, v] of Object.entries((data["talents"] as Record<string, number>) ?? {})) {
      game.talents.set(k, v);
    }
    for (const [k, v] of Object.entries((data["relics"] as Record<string, string>) ?? {})) {
      game.relics.set(k as RelicSlot, v);
    }
    for (const [k, v] of Object.entries((data["relicLevels"] as Record<string, number>) ?? {})) {
      game.relicLevels.set(k as RelicSlot, v);
    }
    const cls = data["heroClass"] as string | null;
    if (typeof cls === "string") game.heroClass = findHeroClass(cls) ?? null;
    const fac = data["faction"] as string | null;
    if (typeof fac === "string") game.faction = findFaction(fac) ?? null;
    game.factionWins = (data["factionWins"] as number) ?? 0;
    for (const [k, v] of Object.entries((data["questStats"] as Record<string, number>) ?? {})) {
      if (k in game.questStats) game.questStats[k as QuestConditionKind] = v;
    }
    for (const [k, v] of Object.entries((data["proficiencies"] as Record<string, { uses: number; level: number }>) ?? {})) {
      game.proficiencies.set(k, v);
    }
    const exp = data["activeExpedition"] as { def: ExpeditionDef; cardId: string; turnsLeft: number } | null;
    game.activeExpedition = exp ?? null;
    game.bankedMana = num("bankedMana");
    for (const b of (data["badges"] as string[]) ?? []) game.badges.add(b);
    game.minHpThisGame = num("minHpThisGame", Number.POSITIVE_INFINITY);
    game.lastColor = (data["lastColor"] as string | null) ?? null;
    game.chainCount = num("chainCount");
    game.rewindsLeft = num("rewindsLeft", 1);
    for (const w of (data["whispered"] as string[]) ?? []) game.whispered.add(w);
    game.lastPlay = (data["lastPlay"] as { cardId: string; cost: number } | null) ?? null;
    game.startingManaRef = num("startingManaRef");
    game.enemyAttackPower = num("enemyAttackPower", 5);
    game.enemyAttackEveryTurns = num("enemyAttackEveryTurns", 2);
    game.envDiscountUsed = Boolean(data["envDiscountUsed"]);
    game.pendingManaDrain = num("pendingManaDrain");
    game.pendingDamageReduce = num("pendingDamageReduce");
    game.pendingWard = num("pendingWard");
    game.pendingFreeze = num("pendingFreeze");
    game.pendingVolt = num("pendingVolt");
    game.pendingSurge = num("pendingSurge");
    game.pendingChain = num("pendingChain");
    game.pendingBloom = num("pendingBloom");
    game.pendingSpore = num("pendingSpore");
    game.pendingRoot = num("pendingRoot");
    game.pendingTide = num("pendingTide");
    game.pendingMirror = num("pendingMirror");
    game.pendingVeil = num("pendingVeil");
    game.pendingRadiance = num("pendingRadiance");
    game.pendingBlessing = num("pendingBlessing");
    for (const e of (data["gachaHistory"] as GachaHistoryEntry[]) ?? []) {
      if (e !== null && e !== undefined) game.gachaHistory.push(e);
    }
    return game;
  }

  snapshot(): OmniCardSnapshot {
    return {
      turn: this.turn,
      level: this.level,
      heroLevel: this.heroLevel,
      heroExp: this.heroExp,
      talents: Object.fromEntries(this.talents),
      relics: Object.fromEntries(this.relics),
      relicLevels: Object.fromEntries(this.relicLevels),
      heroClass: this.heroClass?.id ?? null,
      faction: this.faction?.id ?? null,
      factionWins: this.factionWins,
      phase: this.currentPhase,
      mana: this.mana,
      activePath: this.stack.map((gate) => gate.gateId),
      playedGateIds: [...this.playedGateIds],
      status: this.gameStatus,
      hp: this.combat.hp,
      enemyHp: this.combat.enemyHp,
      armor: this.combat.armor,
      enemyArmor: this.combat.enemyArmor,
      hand: [...this.hand],
      deckCount: this.deck.length,
      discardCount: this.discard.length,
      log: [...this.log],
        damageDealt: this.combat.damageDealt,
        damageTaken: this.combat.damageTaken,
        enemyEmbargoed: this.combat.status["embargo"] ?? 0,
        imbalance: this.imbalance,
        entropy: this.entropy,
        collection: [...this.collection],
        shards: this.shards,
        currency: this.currency,
        shop: [...this.shop],
        completedQuests: [...this.completedQuests],
        proficiencies: Object.fromEntries(this.proficiencies),
        expedition: this.expedition,
        enemyIntent: this.enemyIntent,
        badges: [...this.badges],
        bankedMana: this.bankedMana,
        questsAvailable: this.availableQuests().length,
        fieldColor: this.fieldColor,
        gachaHistory: this.gachaHistory.map((e) => ({ ...e, pulled: [...e.pulled] }))
    };
  }
}

export type { OmniCardDef };
