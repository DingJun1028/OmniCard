import { findCardDefAny } from "./deck.js";
import { parseEffect } from "./effects.js";
import type { OmniCardGame } from "./engine.js";
import { findFaction } from "./factions.js";
import { createChoiceGateId, SelfAwakeningMonitor, type ChoiceGate, type GrowthSample, type SelfAwakeningSnapshot } from "../../src/index.js";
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
  imbalance: -1.5,
  lifesteal: 1.5,
  thorns: 1.5,
  combo: 2,
  overload: 2.5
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

function bestPathOf(def: OmniCardDef, colorBonus: number, weight: (key: string) => number = (k) => EFFECT_SCORE[k] ?? 0): { path: number[]; score: number } {
  const root = def.choices.find((c) => c.parentSequence === undefined) ?? def.choices[0];
  if (root === undefined) {
    return { path: [], score: 0 };
  }
  const scoreWith = (effect: string) => {
    let total = 0;
    for (const token of parseEffect(effect)) {
      const v = token.value + (token.value > 0 ? colorBonus : 0);
      total += weight(token.key) * v;
    }
    return total;
  };
  let best = { path: [root.sequence], score: scoreWith(root.effect) };
  for (const child of def.choices) {
    if (child.parentSequence === root.sequence) {
      const s = scoreWith(child.effect);
      if (s > best.score) {
        best = { path: [root.sequence, child.sequence], score: s };
      }
    }
  }
  return best;
}


export interface SituationAwareness {
  lethalThreat: boolean;
  enemyLethal: boolean;
  lowHp: boolean;
  embargoNearWin: boolean;
  imbalanceDanger: boolean;
  entropyNearWin: boolean;
  questsPending: number;
  questHints: string[];
  expeditionInProgress: boolean;
  enemyPhaseAhead: boolean;
  loadoutHints: string[];
  hints: string[];
}

/** 當下戰場覺察：彙整各種情境旗標與提示（零算力純規則）。 */
export function assessSituation(game: OmniCardGame): SituationAwareness {
  const snap = game.snapshot();
  const cfg = game.gameConfig;
  const lethalThreat = snap.status === "in_progress" && snap.enemyIntent >= snap.hp && snap.hp > 0;
  const lowHp = snap.hp <= Math.max(5, Math.floor(cfg.startingHp / 3));
  const embargoNearWin = snap.enemyEmbargoed >= cfg.embargoWinThreshold - 1;
  const imbalanceDanger = snap.imbalance >= 0.7;
  const entropyNearWin = snap.entropy <= cfg.entropyWin + 2;
  const enemyLethal = snap.status === "in_progress" && snap.enemyHp <= snap.mana * 3 + 5;
  const hints: string[] = [];
  if (lethalThreat) hints.push("\u81f4\u547d\u5a01\u8105\uff1a\u4e0b\u56de\u5408\u654d\u5bb3\u5c31\u8f38\uff0c\u512a\u5148\u8b77\u7532/\u6cbb\u7652\uff01");
  if (embargoNearWin) hints.push("\u5c01\u7d42\u5c31\u7dda\uff0c\u512a\u5148\u6253 embargo / lockout_win \u5361\uff01");
  if (imbalanceDanger) hints.push("\u5931\u8861\u5371\u96aa\uff0c\u512a\u5148\u6253 remedy \u5361\uff01");
  if (entropyNearWin) hints.push("\u71b5\u6e1b\u51c8\u5316\u5c31\u7dda\uff0c\u53ef\u6253\u964d\u71b5\u5361\u76f4\u52dd\uff01");
  if (enemyLethal) hints.push("\u654d\u65b9\u5c31\u7d00\uff0c\u53ef\u76f4\u63a5\u8f38\u51fa\u6b7a\u6bb5\uff01");
  if (snap.questsAvailable > 0) hints.push("\u6709\u65b0\u624b\u4efb\u52d9\u53ef\u5b8c\u6210\u9818\u734e\u52f5\u3002");
  if (snap.expedition !== null) hints.push("\u51fa\u5f81\u9032\u884c\u4e2d\uff0c\u5c1a\u672a\u5b8c\u6210\u3002");
  const questHints: string[] = [];
  for (const q of game.availableQuests()) {
    if (q.condition !== undefined) {
      const p = game.questProgress(q.id);
      if (p !== null && !p.completed) {
        questHints.push(`${q.name} ${p.current}/${p.target}`);
        if (p.target - p.current === 1) {
          hints.push(`任務「${q.name}」差一步達成！`);
        }
      }
    }
  }
  const loadoutHints: string[] = [];
  if (game.factionInfo === null) {
    loadoutHints.push("尚未選擇陣營，請選擇 chooseFaction(赤/橙/黃/綠/青/碧/藍/靛/紫/黑 共 10 色)，精靈會化身該陣營主神。");
  }
  if (game.heroClassInfo === null) {
    loadoutHints.push("尚未選擇職業，請選擇 chooseClass(\"warrior\"/\"mage\"/\"rogue\")。");
  }
  if (snap.relics["weapon"] === undefined) {
    loadoutHints.push("武器槽位空，請考慮 equipRelic(\"RELIC-W1\")。");
  }
  if (snap.relics["armor"] === undefined) {
    loadoutHints.push("護甲槽位空，請考慮 equipRelic(\"RELIC-A1\")。");
  }
  if (snap.relics["charm"] === undefined) {
    loadoutHints.push("護符槽位空，請考慮 equipRelic(\"RELIC-C1\")。");
  }
  if (Object.keys(snap.talents).length === 0) {
    loadoutHints.push("尚未購買天賦，請考慮 buyTalent(\"TALENT-VITA\") 等。");
  }
  return {
    lethalThreat,
    enemyLethal,
    lowHp,
    embargoNearWin,
    imbalanceDanger,
    entropyNearWin,
    questsPending: snap.questsAvailable,
    questHints,
    expeditionInProgress: snap.expedition !== null,
    enemyPhaseAhead: game.gameConfig.enemyTurnEnabled && snap.phase === "MAIN",
    loadoutHints,
    hints
  };
}

/** 依目前場上狀態給出新手引導文字。 */
export interface SpiritPersona {
  factionId: string;
  factionName: string;
  godId: string;
  godName: string;
  motto: string;
  style: string;
}

/** 精靈化身為玩家所選陣營的英雄主神。 */
export function spiritPersona(game: OmniCardGame): SpiritPersona | null {
  const f = game.factionInfo;
  if (f === null) return null;
  const god = findCardDefAny(f.heroGodId);
  return {
    factionId: f.id,
    factionName: f.name,
    godId: f.heroGodId,
    godName: god?.name ?? f.heroGodId,
    motto: f.motto,
    style: f.style
  };
}

export function spiritGuide(game: OmniCardGame): string[] {
  const snap = game.snapshot();
  const persona = spiritPersona(game);
  const hints: string[] = [persona !== null ? "【" + persona.godName + "】 " + persona.motto : "【萬能卡牌精靈】"];
  if (snap.status !== "in_progress") {
    hints.push(snap.status === "won" ? "勝利！恭喜通關。" : "本局已結束，可重新開局挑戰更高關卡。");
    return hints;
  }
  if (game.factionInfo === null) {
    const rec = spiritRecommendLoadout();
    if (rec !== null && rec.factionId !== null) {
      const f = findFaction(rec.factionId);
      const color = f !== undefined ? f.color : rec.factionId;
      const pct = (rec.winRate * 100).toFixed(0);
      const cls = rec.classId === null ? "" : " + \u804c\u696d " + rec.classId;
      hints.push("\u3010\u958b\u5c40\u5efa\u8b70\u3011\u4f9d\u6b77\u53f2\u8a18\u61b6\uff08\u52dd\u7387 " + pct + "%\uff09\uff0c\u5efa\u8b70\u9078\u64c7\u9663\u71df\u300c" + color + "\u300d(" + rec.factionId + ")" + cls + "\uff5c\u5e73\u5747 " + rec.avgScore.toFixed(1) + " \u56de\u5408\u3002");
    }
  }
  for (const h of assessSituation(game).loadoutHints) {
    hints.push(h);
  }
  if (snap.questsAvailable > 0) {
    hints.push(`有 ${snap.questsAvailable} 個新手任務可完成，完成可獲得新手牌組與獎勵（completeQuest）。`);
  }
  if (snap.phase === "DRAW") {
    hints.push("抽牌階段：已自動抽 1 張，請推進到 MAIN 階段出牌。");
  } else if (snap.phase === "MAIN" && game.gameConfig.enemyTurnEnabled) {
    hints.push("\u6575\u65b9\u56de\u5408\u5c07\u884c\u52d5\uff08ENEMY\uff09\uff0c\u53ef\u63d0\u524d\u8b77\u7532/\u6cbb\u7652\u3002");
  } else if (snap.phase === "MAIN") {
    hints.push(`MAIN 階段：法力 ${snap.mana}，手牌 ${snap.hand.length} 張。可用 suggestBestPlay 取得最佳出牌提示。`);
  } else if (snap.phase === "BATTLE") {
    hints.push("BATTLE 階段：可使用 attackEnemy 直接攻擊敵方。");
  } else if (snap.phase === "END") {
    hints.push("END 階段：回合即將結束，可呼叫 endTurn 進入下一回合。");
  }
  const chain = game.resonanceChain;
  if (chain.chainCount >= 2 && chain.lastColor !== null) {
    hints.push("\u5171\u9cf4\u93c8 x" + chain.chainCount + "\uff08\u8272\u5f69 " + chain.lastColor + "\uff09\uff1a\u7e7c\u7e8c\u6253\u51fa\u540c\u8272\u5361\u53ef\u518d +1\u3002");
  }
  if (snap.enemyEmbargoed >= 3) {
    hints.push(`敵方封終已達 ${snap.enemyEmbargoed} 層（達 4 層直接勝利），把握 lockout_win 卡牌！`);
  }
  if (snap.imbalance >= 0.8) {
    hints.push(`失衡值危險（${snap.imbalance.toFixed(2)} / 1.00 會崩潰敗北），優先打出 remedy 卡牌。`);
  }
  hints.push(`場地色為「${snap.fieldColor}」，打出同色卡效果 +1。`);
  if (spiritMemory.sampleCount > 0) {
    const winRatePct = (spiritMemory.winRate * 100).toFixed(0);
    hints.push("\u3010\u89ba\u9192\u7b49\u7d1a\uff1a" + spiritMemory.awakeningLevelName + "\uff5c\u6a23\u672c " + spiritMemory.sampleCount + "\uff5c\u52dd\u7387 " + winRatePct + "%\u3011");
    const memSuggestion = spiritSuggestFromMemory();
    if (memSuggestion !== null) {
      hints.push("\u3010\u81ea\u6211\u5b78\u7fd2\u5efa\u8b70\u3011\u6b77\u5f80\u5c0d\u6230\u8a18\u9304\uff08\u52dd\u7387 " + winRatePct + "%\uff09\uff0c\u63a8\u85a6\u914d\u7f6e\uff1a" + memSuggestion + "\u3002");
    }
  }
  hints.push(...assessSituation(game).hints);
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
  const situation = assessSituation(game);
  const w = (key: string): number => {
    let mult = EFFECT_SCORE[key] ?? 0;
    if (situation.lethalThreat && (key === "armor" || key === "heal" || key === "damage_reduce")) mult *= 3;
    if (situation.embargoNearWin && (key === "embargo" || key === "lockout_win")) mult *= 3;
    if (situation.imbalanceDanger && key === "remedy") mult *= 3;
    if (situation.enemyLethal && (key === "damage" || key === "piercing")) mult *= 2;
    if (situation.lowHp && key === "heal") mult *= 2;
    return mult;
  };
  let best: SpiritSuggestion | null = null;
  for (const cardId of snap.hand) {
    const def = findCardDefAny(cardId);
    if (def === undefined || def.cost > snap.mana) {
      continue;
    }
    const { path, score } = bestPathOf(def, colorBonus(cardId), w);
    const chain = game.resonanceChain;
    const chainPotential = def.color !== undefined && def.color === chain.lastColor
      ? Math.min(chain.chainCount, Math.max(game.gameConfig.resonanceMaxChain - 1, 0))
      : 0;
    const total = score + colorBonus(cardId) * 0.5 + chainPotential * 0.5;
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
let spiritMemory = new SelfAwakeningMonitor();

export function spiritMemoryStats(): { sampleCount: number; winRate: number; awakeningLevel: number; awakened: boolean; awakeningLevelName: string } {
  return {
    sampleCount: spiritMemory.sampleCount,
    winRate: spiritMemory.winRate,
    awakeningLevel: spiritMemory.awakeningLevel,
    awakened: spiritMemory.awakened,
    awakeningLevelName: spiritMemory.awakeningLevelName
  };
}

export function resetSpiritMemory(): void {
  spiritMemory.reset();
}

export function exportSpiritMemory(): string {
  return JSON.stringify(spiritMemory.toJSON());
}

export function loadSpiritMemory(json: string): boolean {
  try {
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== "object" || parsed === null) {
      return false;
    }
    const snap = parsed as Record<string, unknown>;
    if (typeof snap.samples !== "number" || typeof snap.wins !== "number") {
      return false;
    }
    if (typeof snap.byConfig !== "object" || snap.byConfig === null) {
      return false;
    }
    for (const entry of Object.values(snap.byConfig as Record<string, unknown>)) {
      if (typeof entry !== "object" || entry === null) {
        return false;
      }
      const e = entry as Record<string, unknown>;
      if (typeof e.n !== "number" || typeof e.wins !== "number") {
        return false;
      }
    }
    spiritMemory = SelfAwakeningMonitor.fromJSON(snap as unknown as SelfAwakeningSnapshot);
    return true;
  } catch {
    return false;
  }
}

function spiritConfigHash(game: OmniCardGame): string {
  const f = game.factionInfo?.id ?? "none";
  const c = game.heroClassInfo?.id ?? "none";
  return "faction=" + f + "|class=" + c;
}

export function recordSpiritGameResult(game: OmniCardGame): void {
  const won = game.snapshot().status === "won";
  const sample: GrowthSample = { configHash: spiritConfigHash(game), won, score: game.snapshot().turn };
  spiritMemory.record(sample);
}

/** 自我學習：根據紀錄推議最佳配置。 */
export function spiritSuggestFromMemory(minSamples = 3): string | null {
  return spiritMemory.suggestConfig(minSamples);
}

export interface SpiritLoadoutRecommendation {
  factionId: string | null;
  classId: string | null;
  winRate: number;
  avgScore: number;
  samples: number;
}

export function spiritRecommendLoadout(minSamples = 3): SpiritLoadoutRecommendation | null {
  const detail = spiritMemory.suggestConfigDetail(minSamples);
  if (detail === null) {
    return null;
  }
  const hash = detail.configHash;
  let factionId: string | null = null;
  let classId: string | null = null;
  for (const part of hash.split("|")) {
    const eq = part.indexOf("=");
    if (eq < 0) {
      continue;
    }
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === "faction" && value !== "none") {
      factionId = value;
    }
    if (key === "class" && value !== "none") {
      classId = value;
    }
  }
  return { factionId, classId, winRate: detail.winRate, avgScore: detail.avgScore, samples: detail.n };
}

export interface SpiritAuditEntry {
  cardId: string;
  issues: string[];
}

function cardChoiceGates(def: OmniCardDef): ChoiceGate[] {
  const gateIdOf = (sequence: number) => createChoiceGateId({ category: "CARD", sourceId: def.cardId, turn: 1, sequence });
  const gates: ChoiceGate[] = def.choices.map((choice) => ({
    gateId: gateIdOf(choice.sequence),
    ...(choice.parentSequence !== undefined ? { parentGateId: gateIdOf(choice.parentSequence) } : {}),
    childGateIds: []
  }));
  for (const gate of gates) {
    if (gate.parentGateId !== undefined) {
      const parent = gates.find((g) => g.gateId === gate.parentGateId);
      if (parent !== undefined) {
        parent.childGateIds.push(gate.gateId);
      }
    }
  }
  return gates;
}

export function spiritAuditCard(cardId: string): string[] {
  const def = findCardDefAny(cardId);
  if (def === undefined) {
    return ["\u672a\u77e5\u5361\u724c\uff1a" + cardId];
  }
  return spiritMemory.diagnose(cardChoiceGates(def)).map((e) => e.code + ": " + e.message);
}

export function spiritAuditDeck(cardIds: readonly string[]): SpiritAuditEntry[] {
  const entries: SpiritAuditEntry[] = [];
  for (const cardId of cardIds) {
    const issues = spiritAuditCard(cardId);
    if (issues.length > 0) {
      entries.push({ cardId, issues });
    }
  }
  return entries;
}

export function autoPlayTurn(game: OmniCardGame): string[] {
  const notes: string[] = [];
  for (const entry of spiritAuditDeck(game.snapshot().hand)) {
    notes.push("\u5de1\u6aa2\uff1a" + entry.cardId + " \u5b58\u5728\u7570\u5e38 " + entry.issues.join("; "));
  }
  for (;;) {
    const suggestion = suggestBestPlay(game);
    if (suggestion === null) {
      break;
    }
    const played = game.playCard(suggestion.cardId, suggestion.path);
    notes.push(`精靈出牌：${suggestion.cardId} 路徑 [${suggestion.path.join("→")}]（${suggestion.reason}）→ ${played.join(", ")}`);
  }
  while (game.snapshot().phase !== "END" && game.snapshot().status === "in_progress") {
    const phase = game.snapshot().phase;
    if (phase === "BATTLE" && assessSituation(game).enemyLethal) {
      const target = game.snapshot().enemyHp;
      notes.push(...game.attackEnemy(target));
    }
    game.advancePhase();
  }
  recordSpiritGameResult(game);
  return notes;
}
