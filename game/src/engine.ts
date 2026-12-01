import {
  detectChoiceCycle,
  parseChoiceGateId,
  peekChoiceGate,
  popChoiceGate,
  pushChoiceGate,
  validateChoiceTree,
  ValidationError,
  ValidationErrorCode,
  type ChoiceGate,
  type ChoiceGateId,
  type ChoiceGateStack
} from "../../src/index.js";

import { buildCardChoiceTree } from "./choice-tree.js";
import { findCardDefAny, ALL_CARDS, shuffle } from "./deck.js";
import { buildShop, LEVEL_REWARD, priceOfCard, shardCostOfCard } from "./collection.js";
import { applyEffectToState, enemyAttack, pickEnemyMove, type CombatState, type EnemyBehavior } from "./combat.js";
import { parseEffect } from "./effects.js";
import { eventGateId } from "./gates.js";
import { pickEvent } from "./events.js";
import { buildTurnTimeline, validateTimeline } from "./timeline.js";
import { CARD_COLORS, PHASES, type CardColor, type GamePhase, type GameStatus, type OmniCardDef, type OmniCardSnapshot } from "./types.js";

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
  enemyBehavior?: EnemyBehavior;
  startingHand?: string[];
  collection?: string[];
  currency?: number;
  shards?: number;
}

const DEFAULT_HAND_SIZE = 4;
const HAND_LIMIT = 7;
const EMBARGO_WIN_THRESHOLD = 4;
const AETHER_RAIN_EVERY_TURNS = 3;
const EVENT_TRIGGER_EVERY = 3;
const IMBALANCE_LOSE = 1.0;
const ENTROPY_WIN = -10;
const DEFAULT_DECK_SIZE = 12;

export class OmniCardGame {
  private turn = 0;
  private phaseIndex = -1;
  private mana = 0;
  private maxMana = 0;
  private maxManaCap = 10;
  private readonly stack: ChoiceGateStack = [];
  private readonly timeline: ChoiceGate[] = [];
  private readonly playedGateIds: ChoiceGateId[] = [];
  private readonly combat: CombatState;
  private readonly deck: string[];
  private hand: string[] = [];
  private readonly discard: string[] = [];
  private readonly log: string[] = [];
  private gameStatus: GameStatus = "in_progress";
  private readonly enemyAttackPower: number;
  private readonly enemyAttackEveryTurns: number;
  private readonly enemyBehavior: EnemyBehavior;
  private readonly enemyMaxHp: number;
  private enemyAttackCount = 0;
  private startingManaRef = 0;
  private envDiscountUsed = false;
  private pendingDamageReduce = 0;
  private pendingManaDrain = 0;
  private pendingThorns = 0;
  private cardsPlayedThisTurn = 0;
  private imbalance = 0;
  private entropy = 0;
  private eventTriggers = 0;
  private eventTier = 0;
  private playedColorsThisTurn: string[] = [];
  private readonly collection: string[] = [];
  private shards = 0;
  private currency = 0;
  private shop: string[] = [];

  constructor(options?: OmniCardGameOptions) {
    const startingMana = options?.startingMana ?? 0;
    if (!Number.isSafeInteger(startingMana) || startingMana < 0) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Starting Mana",
        message: `startingMana must be a non-negative integer, received: ${String(startingMana)}`,
        details: { startingMana }
      });
    }
    const maxMana = options?.maxMana ?? 10;
    if (!Number.isSafeInteger(maxMana) || maxMana < 1) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Invalid Max Mana",
        message: `maxMana must be a positive integer, received: ${String(maxMana)}`,
        details: { maxMana }
      });
    }
    const startingHp = options?.startingHp ?? 30;
    const enemyHp = options?.enemyHp ?? 30;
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
    this.combat = { hp: startingHp, enemyHp, armor: 0, damageDealt: 0, damageTaken: 0, status: {} };
    const handSize = options?.handSize ?? DEFAULT_HAND_SIZE;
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
    this.shop = buildShop(ALL_CARDS.map((c) => c.cardId), this.collection, options?.deckSeed ?? 1);
    const deckSource = owned !== undefined && owned.length > 0 ? owned : ALL_CARDS.map((c) => c.cardId);
    const size = options?.deckSize ?? DEFAULT_DECK_SIZE;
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
    this.enemyAttackPower = options?.enemyAttackPower ?? 3;
    this.enemyAttackEveryTurns = options?.enemyAttackEveryTurns ?? 2;
    this.enemyBehavior = options?.enemyBehavior ?? "steady";
    this.enemyMaxHp = enemyHp;
    this.log.push(`開局：HP ${startingHp} vs 敵方 ${enemyHp}，手牌 ${this.hand.length} 張，收藏 ${this.collection.length} 張，萬能幣 ${this.currency}，碎片 ${this.shards}`);
    this.log.push(`場域色：${this.fieldColor}`);
  }

  get currentTurn(): number {
    return this.turn;
  }

  get currentPhase(): GamePhase | undefined {
    return PHASES[this.phaseIndex];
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

  private checkEnd(): void {
    const embargo = this.combat.status["embargo"] ?? 0;
    if (this.combat.enemyHp <= 0) {
      this.gameStatus = "won";
      this.log.push("勝利：敵方 HP 已歸零");
    } else if (embargo >= EMBARGO_WIN_THRESHOLD) {
      this.gameStatus = "won";
      this.log.push(`勝利：通訊中斷（敵方封緘 ${embargo} 張達標）`);
    } else if (this.combat.hp <= 0) {
      this.gameStatus = "lost";
      this.log.push("敗北：我方 HP 已歸零");
    } else if (this.imbalance >= IMBALANCE_LOSE) {
      this.gameStatus = "lost";
      this.log.push(`敗北：系統崩潰（失衡 ${this.imbalance.toFixed(2)} 達 1.00）`);
    } else if (this.entropy <= ENTROPY_WIN) {
      this.gameStatus = "won";
      this.log.push(`勝利：熵減淨化（熵值 ${this.entropy} 達 ${ENTROPY_WIN}）`);
    }
  }

  attackEnemy(amount: number): string[] {
    if (this.gameStatus !== "in_progress") {
      return [];
    }
    const absorbed = Math.min(this.combat.armor, amount);
    this.combat.armor -= absorbed;
    const through = amount - absorbed;
    this.combat.enemyHp -= through;
    this.combat.damageDealt += through;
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
    this.turn += 1;
    this.phaseIndex = 0;
      this.maxMana = Math.min(Math.max(this.turn, this.startingManaRef), this.maxManaCap);
    this.mana = this.maxMana;
    this.armorReset();
    this.envDiscountUsed = false;
    this.cardsPlayedThisTurn = 0;
    this.playedColorsThisTurn = [];
    const gates = buildTurnTimeline(this.turn);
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
    pushChoiceGate(this.stack, phase);
    this.drawCards(1);
    this.log.push(`第 ${this.turn} 回合開始：法力 ${this.mana}/${this.maxMana}，護甲重置，場域色 ${this.fieldColor}`);
    const eventTierNow = Math.floor(this.eventTriggers / EVENT_TRIGGER_EVERY);
    if (eventTierNow > this.eventTier) {
      this.fireEvent(eventTierNow);
    }
    if (this.imbalance > 0) {
      const drain = Math.round(this.imbalance * 2);
      if (drain > 0) {
        this.combat.hp -= drain;
        this.combat.damageTaken += drain;
        this.log.push(`失衡侵蝕：扣除 ${drain} 生命（失衡 ${this.imbalance.toFixed(2)}）`);
        this.checkEnd();
      }
    }
    if (this.turn % this.enemyAttackEveryTurns === 0) {
      this.enemyAttackCount += 1;
      const move = pickEnemyMove(this.enemyBehavior, this.enemyAttackCount, this.enemyAttackPower);
      if (move.kind === "heal") {
        this.combat.enemyHp = Math.min(this.enemyMaxHp, this.combat.enemyHp + move.amount);
        this.log.push(`敵方自我修復：回復 ${move.amount} HP（現 ${this.combat.enemyHp}）`);
        this.checkEnd();
        return phase.gateId;
      }
      if (move.kind === "curse") {
        this.imbalance = Math.min(1, this.imbalance + 0.1);
        this.log.push(`詛咒：失衡 +0.10（現 ${this.imbalance.toFixed(2)}）`);
      }
      const raw = move.amount;
      const drained = Math.min(this.pendingManaDrain, raw);
      const afterDrain = raw - drained;
      const absorbedByReduce = Math.min(this.pendingDamageReduce, afterDrain);
      const finalDamage = Math.max(0, afterDrain - this.pendingDamageReduce);
      const notes = enemyAttack(this.combat, finalDamage);
      if (move.kind === "heavy") {
        notes.push("敵方重擊！");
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
      }
      this.log.push(...notes);
      this.checkEnd();
    }
    return phase.gateId;
  }

  private armorReset(): void {
    this.combat.armor = 0;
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
            this.log.push(`抽到 ${next}`);
          }
        } else {
          this.log.push("牌庫枯竭判負：無牌可抽");
          this.gameStatus = "lost";
        }
      } else {
        this.hand.push(card);
        this.log.push(`抽到 ${card}`);
      }
    }
  }

  advancePhase(): ChoiceGateId | undefined {
    if (this.gameStatus !== "in_progress") {
      return undefined;
    }
    const next = PHASES[this.phaseIndex + 1];
    if (next === undefined) {
      return undefined;
    }
    this.phaseIndex += 1;
    const gates = buildTurnTimeline(this.turn);
    const phase = gates[this.phaseIndex];
    if (phase === undefined) {
      return undefined;
    }
    const top = peekChoiceGate(this.stack);
    if (top !== undefined && top.gateId !== phase.parentGateId) {
      popChoiceGate(this.stack);
    }
    pushChoiceGate(this.stack, phase);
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
    const envDiscount = this.turn % AETHER_RAIN_EVERY_TURNS === 0 && !this.envDiscountUsed ? 1 : 0;
    const colorBonus = def.color !== undefined && def.color === this.fieldColor ? 1 : 0;
    const effectiveCost = Math.max(0, def.cost - envDiscount);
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
      pushChoiceGate(this.stack, node.gate);
      played.push(node.gate.gateId);
      this.playedGateIds.push(node.gate.gateId);
      const notes: string[] = [];
      if (colorBonus > 0) {
        notes.push(`場域同色（${this.fieldColor}）：效果數值 +1`);
      }
      pendingOverload += this.applyEffectString(node.effect, colorBonus, notes, def.color);
      this.log.push(`${def.name}・${node.label}：${notes.join("；")}`);
    }

    this.hand.splice(handIndex, 1);
    this.discard.push(def.cardId);
    this.cardsPlayedThisTurn += 1;
    if (def.color !== undefined) {
      this.playedColorsThisTurn.push(def.color);
    }
    if (envDiscount > 0) {
      this.envDiscountUsed = true;
      this.log.push(`數據雨：本回合首張卡費用 -${envDiscount}`);
    }
    if (colorBonus > 0) {
      this.log.push(`場域同色加成已套用（${this.fieldColor}）`);
    }
    this.mana -= effectiveCost;
    if (pendingOverload > 0 && this.mana === 0) {
      this.attackEnemy(pendingOverload);
      this.log.push(`過載引爆：對敵方造成 ${pendingOverload} 傷害`);
    }
    this.checkEnd();
    return played;
  }

  private fireEvent(tier: number): void {
    this.eventTier = tier;
    const event = pickEvent(tier);
    const gateId = eventGateId(this.turn, tier);
    const gate: ChoiceGate = { gateId, childGateIds: [] };
    pushChoiceGate(this.stack, gate);
    this.playedGateIds.push(gateId);
    const notes: string[] = [];
    this.applyEffectString(event.effect, 0, notes);
    this.log.push(`事件觸發 ${event.name}（${event.eventId}，${gateId}）：${notes.join("；")}`);
    this.checkEnd();
  }

  private applyEffectString(effect: string, colorBonus: number, notes: string[], cardColor?: string): number {
    let overload = 0;
    for (const token of parseEffect(effect)) {
      if (colorBonus > 0) {
        token.value = token.value + 1;
      }
      if (token.key === "damage") {
        notes.push(...this.attackEnemy(token.value));
      } else if (token.key === "piercing") {
        this.combat.enemyHp -= token.value;
        this.combat.damageDealt += token.value;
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
        notes.push(`费用剝奪：下次敵方攻擊 -${token.value}`);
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
      } else if (token.key === "lifesteal") {
        this.combat.hp += token.value;
        notes.push(`吸血：回復 ${token.value} 生命`);
      } else if (token.key === "thorns") {
        this.pendingThorns += token.value;
        notes.push(`荊棘：下次敵方攻擊反彈 ${token.value} 傷害`);
      } else if (token.key === "combo") {
        if (this.cardsPlayedThisTurn >= 1) {
          notes.push(...this.attackEnemy(token.value));
          notes.push(`連擊觸發：額外 ${token.value} 傷害`);
        } else {
          notes.push("連擊未觸發（本回合首張卡）");
        }
      } else if (token.key === "resonate") {
      if (
        cardColor !== undefined &&
        this.cardsPlayedThisTurn >= 1 &&
        this.playedColorsThisTurn.includes(cardColor)
      ) {
        notes.push(...this.attackEnemy(token.value));
        notes.push(`共鳴觸發（${cardColor}）：額外 ${token.value} 傷害`);
      } else {
        notes.push("共鳴未觸發（本回合尚無同色出牌）");
      }
    } else if (token.key === "overload") {
        overload += token.value;
        notes.push(`過載充能 ${token.value}（法力歸零時引爆）`);
      }
    }
    return overload;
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
    const price = priceOfCard(id);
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
    this.log.push(`合成 ${def.name}（${id}，稀有度 ${def.rarity ?? "普通"}，元素 ${def.color ?? "無"}）：-${cost} 碎片，現 ${this.shards}`);
  }

  completeLevel(): void {
    this.currency += LEVEL_REWARD.currency;
    this.shards += LEVEL_REWARD.shards;
    this.log.push(`關卡完成：+${LEVEL_REWARD.currency} 萬能幣，+${LEVEL_REWARD.shards} 萬能卡牌碎片（現 ${this.currency} 幣 / ${this.shards} 碎片）`);
  }

  refreshShop(seed?: number): void {
    this.shop = buildShop(ALL_CARDS.map((c) => c.cardId), this.collection, seed ?? this.turn * 17 + 5);
    this.log.push(`商店刷新：${this.shop.length} 張未擁有卡牌上架`);
  }

  endTurn(): void {
    if (this.gameStatus !== "in_progress") {
      return;
    }
    while (this.phaseIndex < PHASES.length - 1) {
      this.advancePhase();
    }
    while (this.hand.length > HAND_LIMIT) {
      const c = this.hand.pop();
      if (c !== undefined) {
        this.discard.push(c);
        this.log.push(`手牌超過上限 ${HAND_LIMIT}，棄置 ${c}`);
      }
    }
    this.log.push(`第 ${this.turn} 回合結束`);
  }

  peekChoice(): ChoiceGate | undefined {
    return peekChoiceGate(this.stack);
  }

  resolveTopChoice(): ChoiceGate | undefined {
    return popChoiceGate(this.stack);
  }

  snapshot(): OmniCardSnapshot {
    return {
      turn: this.turn,
      phase: this.currentPhase,
      mana: this.mana,
      activePath: this.stack.map((gate) => gate.gateId),
      playedGateIds: [...this.playedGateIds],
      status: this.gameStatus,
      hp: this.combat.hp,
      enemyHp: this.combat.enemyHp,
      armor: this.combat.armor,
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
        shop: [...this.shop]
    };
  }
}

export type { OmniCardDef };
