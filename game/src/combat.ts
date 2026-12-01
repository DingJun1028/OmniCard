import { parseEffect } from "./effects.js";

export interface CombatState {
  hp: number;
  enemyHp: number;
  armor: number;
  damageDealt: number;
  damageTaken: number;
  status: Record<string, number>;
}

export function applyEffectToState(state: CombatState, effect: string): string[] {
  const notes: string[] = [];
  for (const token of parseEffect(effect)) {
    const v = token.value;
    switch (token.key) {
      case "damage":
        state.enemyHp -= v;
        state.damageDealt += v;
        notes.push(`對敵方造成 ${v} 傷害`);
        break;
      case "piercing":
        state.enemyHp -= v;
        state.damageDealt += v;
        notes.push(`貫穿 ${v} 傷害（無視護甲）`);
        break;
      case "armor":
        state.armor += v;
        notes.push(`獲得 ${v} 護甲`);
        break;
      case "heal":
        state.hp += v;
        notes.push(`回復 ${v} 生命`);
        break;
      case "damage_self":
        state.hp -= v;
        notes.push(`自身受到 ${v} 傷害`);
        break;
      case "draw":
        notes.push(`抽 ${v} 張牌（由 engine 處理）`);
        break;
      case "mana":
        notes.push(`獲得 ${v} 法力（由 engine 處理）`);
        break;
      default:
        state.status[token.key] = (state.status[token.key] ?? 0) + v;
        notes.push(`觸發 ${token.raw}`);
        break;
    }
  }
  return notes;
}

export type EnemyBehavior = "steady" | "aggressive" | "boss";

export type EnemyMoveKind = "attack" | "heavy" | "heal" | "curse";

export interface EnemyMove {
  kind: EnemyMoveKind;
  amount: number;
}

export function pickEnemyMove(
  behavior: EnemyBehavior,
  attackCount: number,
  attackPower: number
): EnemyMove {
  if (behavior === "steady") {
    return { kind: "attack", amount: attackPower };
  }
  if (behavior === "aggressive") {
    if (attackCount % 3 === 0) {
      return { kind: "heavy", amount: attackPower * 2 };
    }
    return { kind: "attack", amount: attackPower + Math.floor(attackCount / 2) };
  }
  const cycle: readonly EnemyMoveKind[] = ["attack", "heavy", "heal", "curse"];
  const kind = cycle[(attackCount - 1) % cycle.length] ?? "attack";
  if (kind === "heavy") {
    return { kind, amount: attackPower * 2 };
  }
  if (kind === "heal") {
    return { kind, amount: 5 };
  }
  return { kind, amount: attackPower };
}

export function enemyAttack(state: CombatState, amount: number, opts?: { piercing?: boolean }): string[] {
  let remaining = amount;
  if (opts?.piercing !== true && state.armor > 0) {
    const absorbed = Math.min(state.armor, remaining);
    state.armor -= absorbed;
    remaining -= absorbed;
  }
  state.hp -= remaining;
  state.damageTaken += remaining;
  return [`敵方攻擊造成 ${remaining} 傷害`];
}