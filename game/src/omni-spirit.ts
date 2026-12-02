import { findCardDefAny } from "./deck.js";
import { parseEffect } from "./effects.js";
import type { OmniCardGame } from "./engine.js";
import type { OmniCardDef } from "./types.js";

/**
 * 萬能卡牌精靈：零算力（純規則、不耗模型算力）的新手引導 AI。
 * - 全程引導新手遊戲階段（guide）
 * - 牌組完整解說（explainDeck / explainCard）
 * - 最佳實踐出牌提示（suggestBestPlay）
 * - 交付自動出牌（autoPlayTurn）
 */

export interface SpiritSuggestion {
  cardId: string;
  path: number[];
  reason: string;
  score: number;
}

const EFFECT_SCORE: Record<string, number> = {
  damage: 2,
  piercing: 2,
  embargo: 2,
  armor: 1.5,
  heal: 1.2,
  draw: 1,
  mana: 0.5,
  recycle: 0.6,
  remedy: 0.8,
  entropy: 0.3,
  lockout_win: 3,
  event_trigger: 0.4,
  damage_reduce: 0.8,
  mana_drain: 0.8,
  damage_self: -2,
  imbalance: -1.5
};

function scoreEffect(effect: string, colorBonus: number): number {
  let score = 0;
  for (const token of parseEffect(effect)) {
    const weight = EFFECT_SCORE[token.key] ?? 0;
    const value = token.key === "damage_self" || token.key === "imbalance" ? token.value : token.value + (token.value > 0 ? colorBonus : 0);
    score += weight * value;
  }
  return score;
}

function bestPathOf(def: OmniCardDef, colorBonus: number): { path: number[]; score: number } {
  const root = def.choices.find((c) => c.parentSequence === undefined) ?? def.choices[0];
  if (root === undefined) {
    return { path: [], score: 0 };
  }
  let best = { path: [root.sequence], score: scoreEffect(root.effect, colorBonus) };
  for (const child of def.choices) {
    if (child.parentSequence === root.sequence) {
      const s = scoreEffect(child.effect, colorBonus);
      if (s > best.score) {
        best = { path: [root.sequence, child.sequence], score: s };
      }
    }
  }
  return best;
}

/** 依目前場上狀態給出新手引導文字。 */
export function spiritGuide(game: OmniCardGame): string[] {
  const snap = game.snapshot();
  const hints: string[] = ["【萬能卡牌精靈】"];
  if (snap.status !== "in_progress") {
    hints.push(snap.status === "won" ? "勝利！恭喜通關。" : "本局已結束，可重新開局挑戰更高關卡。");
    return hints;
  }
  if (snap.questsAvailable > 0) {
    hints.push(`有 ${snap.questsAvailable} 個新手任務可完成，完成可獲得新手牌組與獎勵（completeQuest）。`);
  }
  if (snap.phase === "DRAW") {
    hints.push("抽牌階段：已自動抽 1 張，請推進到 MAIN 階段出牌。");
  } else if (snap.phase === "MAIN") {
    hints.push(`MAIN 階段：法力 ${snap.mana}，手牌 ${snap.hand.length} 張。可用 suggestBestPlay 取得最佳出牌提示。`);
  } else if (snap.phase === "BATTLE") {
    hints.push("BATTLE 階段：可使用 attackEnemy 直接攻擊敵方。");
  } else if (snap.phase === "END") {
    hints.push("END 階段：回合即將結束，可呼叫 endTurn 進入下一回合。");
  }
  if (snap.enemyEmbargoed >= 3) {
    hints.push(`敵方封終已達 ${snap.enemyEmbargoed} 層（達 4 層直接勝利），把握 lockout_win 卡牌！`);
  }
  if (snap.imbalance >= 0.8) {
    hints.push(`失衡值危險（${snap.imbalance.toFixed(2)} / 1.00 會崩潰敗北），優先打出 remedy 卡牌。`);
  }
  hints.push(`場地色為「${snap.fieldColor}」，打出同色卡效果 +1。`);
  return hints;
}

/** 單張卡牌的完整解說。 */
export function explainCard(cardId: string): string {
  const def = findCardDefAny(cardId);
  if (def === undefined) {
    return `未知卡牌：${cardId}`;
  }
  const lines = [
    `${def.name}（${def.cardId}｜費用 ${def.cost}｜${def.color ?? "無"}｜${def.rarity ?? "普通"}｜${def.category ?? "—"}）`
  ];
  for (const choice of def.choices) {
    const rel = choice.parentSequence === undefined ? "起始選擇" : `接在選擇 ${choice.parentSequence} 之後`;
    lines.push(`  • 選擇 ${choice.sequence}（${rel}）：${choice.label} → 效果 ${choice.effect}`);
  }
  return lines.join("\n");
}

/** 牌組完整解說。 */
export function explainDeck(cardIds: readonly string[]): string[] {
  return cardIds.map((id) => explainCard(id));
}

/** 最佳實踐出牌提示：評估手牌中所有可負擔的卡，回傳最佳（卡牌, 路徑, 原因）。 */
export function suggestBestPlay(game: OmniCardGame): SpiritSuggestion | null {
  const snap = game.snapshot();
  if (snap.status !== "in_progress" || snap.phase !== "MAIN") {
    return null;
  }
  const colorBonus = (id: string) => {
    const def = findCardDefAny(id);
    return def !== undefined && def.color !== undefined && def.color === snap.fieldColor ? 1 : 0;
  };
  let best: SpiritSuggestion | null = null;
  for (const cardId of snap.hand) {
    const def = findCardDefAny(cardId);
    if (def === undefined || def.cost > snap.mana) {
      continue;
    }
    const { path, score } = bestPathOf(def, colorBonus(cardId));
    const total = score + colorBonus(cardId) * 0.5;
    if (best === null || total > best.score) {
      best = {
        cardId: def.cardId,
        path,
        score: total,
        reason: `${def.name} 效果評分 ${total.toFixed(1)}${colorBonus(cardId) > 0 ? "（場地同色 +1）" : ""}`
      };
    }
  }
  return best;
}

/** 交付精靈自動出牌：在 MAIN 階段持續打出最佳提示卡，並推進到回合結束。 */
export function autoPlayTurn(game: OmniCardGame): string[] {
  const notes: string[] = [];
  for (;;) {
    const suggestion = suggestBestPlay(game);
    if (suggestion === null) {
      break;
    }
    const played = game.playCard(suggestion.cardId, suggestion.path);
    notes.push(`精靈出牌：${suggestion.cardId} 路徑 [${suggestion.path.join("→")}]（${suggestion.reason}）→ ${played.join(", ")}`);
  }
  while (game.snapshot().phase !== "END" && game.snapshot().status === "in_progress") {
    game.advancePhase();
  }
  return notes;
}
