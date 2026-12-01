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
import { findCardDef } from "./cards.js";
import { findDc01Card } from "./design-cards.js";
import { buildTurnTimeline, validateTimeline } from "./timeline.js";
import { PHASES, type GamePhase, type OmniCardDef, type OmniCardSnapshot } from "./types.js";

export interface OmniCardGameOptions {
  startingMana?: number;
}

export class OmniCardGame {
  private turn = 0;
  private phaseIndex = -1;
  private mana: number;
  private readonly stack: ChoiceGateStack = [];
  private readonly timeline: ChoiceGate[] = [];
  private readonly playedGateIds: ChoiceGateId[] = [];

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
    this.mana = startingMana;
  }

  get currentTurn(): number {
    return this.turn;
  }

  get currentPhase(): GamePhase | undefined {
    const phase = PHASES[this.phaseIndex];
    return phase;
  }

  get currentMana(): number {
    return this.mana;
  }

  get activePath(): readonly ChoiceGate[] {
    return this.stack;
  }

  startTurn(): ChoiceGateId {
    this.turn += 1;
    this.phaseIndex = 0;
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
    this.mana += 1;
    return phase.gateId;
  }

  advancePhase(): ChoiceGateId | undefined {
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
    return phase.gateId;
  }

  playCard(cardId: string, choiceSequences: readonly number[]): ChoiceGateId[] {
    if (this.currentPhase !== "MAIN") {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdInvalid,
        title: "Wrong Phase",
        message: `Cards can only be played during the MAIN phase, current phase: ${this.currentPhase ?? "none"}`,
        details: { turn: this.turn, phase: this.currentPhase ?? null }
      });
    }
    const def = findCardDef(cardId) ?? findDc01Card(cardId);
    if (def === undefined) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeUnknownChild,
        title: "Unknown Card",
        message: `Unknown card: ${cardId}`,
        details: { cardId }
      });
    }
    if (def.cost > this.mana) {
      throw new ValidationError({
        code: ValidationErrorCode.GateIdCreateInvalid,
        title: "Not Enough Mana",
        message: `Card ${def.cardId} costs ${def.cost}, current mana: ${this.mana}`,
        details: { cardId: def.cardId, cost: def.cost, mana: this.mana }
      });
    }

    const tree = buildCardChoiceTree(def, this.turn);
    const errors = validateChoiceTree(tree.map((node) => node.gate));
    const first = errors[0];
    if (first !== undefined) {
      throw first;
    }
    if (detectChoiceCycle(tree.map((node) => node.gate)) !== null) {
      throw new ValidationError({
        code: ValidationErrorCode.ChoiceTreeCycle,
        title: "Card Choice Cycle Detected",
        message: `Card ${def.cardId} choice tree contains a cycle`,
        details: { cardId: def.cardId, turn: this.turn }
      });
    }

    const bySequence = new Map<number, ChoiceGate>();
    for (const node of tree) {
      bySequence.set(parseChoiceGateId(node.gate.gateId).sequence, node.gate);
    }

    const played: ChoiceGateId[] = [];
    for (const sequence of choiceSequences) {
      const gate = bySequence.get(sequence);
      if (gate === undefined) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeUnknownChild,
          title: "Unknown Choice",
          message: `Card ${def.cardId} has no choice ${sequence} on turn ${this.turn}`,
          details: { cardId: def.cardId, turn: this.turn, sequence }
        });
      }
      const previous = played.length > 0 ? bySequence.get(choiceSequences[played.length - 1] ?? -1) : undefined;
      if (previous !== undefined && gate.parentGateId !== previous.gateId) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeInconsistentLink,
          title: "Choice Path Not Connected",
          message: `Choice ${sequence} is not a child of choice ${choiceSequences[played.length - 1]}`,
          details: { cardId: def.cardId, sequence, parentSequence: choiceSequences[played.length - 1] }
        });
      }
      if (played.length === 0 && gate.parentGateId !== undefined) {
        throw new ValidationError({
          code: ValidationErrorCode.ChoiceTreeInconsistentLink,
          title: "Choice Path Must Start At Root",
          message: `First choice must be a root choice of card ${def.cardId}`,
          details: { cardId: def.cardId, sequence }
        });
      }
      pushChoiceGate(this.stack, gate);
      played.push(gate.gateId);
      this.playedGateIds.push(gate.gateId);
    }

    this.mana -= def.cost;
    return played;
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
      playedGateIds: [...this.playedGateIds]
    };
  }
}

export type { OmniCardDef };
