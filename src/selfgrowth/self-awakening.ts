import { validateChoiceTree } from "../validation/validate-choice-tree.js";
import type { ValidationError } from "../errors/validation-error.js";
import type { ChoiceGate } from "../types/gate.js";

/**
 * 永恆覺醒・自我成長（功能機制，非遊戲內機制）：
 * choice-gate 層級的自我監控學習器。
 * - 永恆覺醒：持續對 choice tree 做自我診斷（validate），並依累積樣本數晉級「覺醒等級」
 * - 自我成長：記錄 (configHash, 勝負) 樣本，自動學習勝率最高的 config 並給出最佳化建議
 */

export interface GrowthSample {
  configHash: string;
  won: boolean;
  score?: number;
}

export const AWAKENING_LEVEL_SPARK = 10;
export const AWAKENING_LEVEL_BLOOM = 50;
export const AWAKENING_LEVEL_AWAKEN = 200;
export const AWAKENING_LEVEL_ETERNAL = 1000;

export const AWAKENING_LEVELS: readonly number[] = [
  AWAKENING_LEVEL_SPARK,
  AWAKENING_LEVEL_BLOOM,
  AWAKENING_LEVEL_AWAKEN,
  AWAKENING_LEVEL_ETERNAL
];

const AWAKENING_LEVEL_NAMES = ["dormant", "spark", "bloom", "awaken", "eternal"] as const;

export interface SelfAwakeningSnapshot {
  samples: number;
  wins: number;
  byConfig: Record<string, { n: number; wins: number; score: number }>;
}

export interface ConfigSuggestion {
  configHash: string;
  n: number;
  wins: number;
  winRate: number;
  avgScore: number;
}

interface ConfigStats {
  n: number;
  wins: number;
  score: number;
}

export class SelfAwakeningMonitor {
  private samples = 0;
  private wins = 0;
  private readonly byConfig = new Map<string, ConfigStats>();

  /** 記錄一筆觀察樣本（自我成長的經驗值）。 */
  record(sample: GrowthSample): void {
    this.samples += 1;
    if (sample.won) {
      this.wins += 1;
    }
    const entry = this.byConfig.get(sample.configHash) ?? { n: 0, wins: 0, score: 0 };
    entry.n += 1;
    if (sample.won) {
      entry.wins += 1;
    }
    entry.score += sample.score ?? 0;
    this.byConfig.set(sample.configHash, entry);
  }

  /** 重置所有累積樣本（例如新賽季）；record 只累積、不覆寫，需明確呼叫才會清空。 */
  reset(): void {
    this.samples = 0;
    this.wins = 0;
    this.byConfig.clear();
  }

  get sampleCount(): number {
    return this.samples;
  }

  get winRate(): number {
    return this.samples === 0 ? 0 : this.wins / this.samples;
  }

  /** 覺醒等級：依累積樣本數達標晉級（永恆覺醒）。 */
  get awakeningLevel(): number {
    let level = 0;
    for (const threshold of AWAKENING_LEVELS) {
      if (this.samples >= threshold) {
        level += 1;
      }
    }
    return level;
  }

  get awakened(): boolean {
    return this.awakeningLevel >= AWAKENING_LEVELS.length;
  }

  get awakeningLevelName(): string {
    return AWAKENING_LEVEL_NAMES[this.awakeningLevel] ?? "dormant";
  }

  /** 自我成長建議：勝率最高且樣本足夠的 configHash；勝率相同時以平均 score 取勝。 */
  suggestConfigDetail(minSamples = 5): ConfigSuggestion | null {
    let best: ConfigSuggestion | null = null;
    let bestRate = -1;
    let bestAvgScore = -Infinity;
    for (const [hash, entry] of this.byConfig) {
      if (entry.n < minSamples) {
        continue;
      }
      const rate = entry.wins / entry.n;
      const avgScore = entry.score / entry.n;
      if (best === null || rate > bestRate || (rate === bestRate && avgScore > bestAvgScore)) {
        bestRate = rate;
        bestAvgScore = avgScore;
        best = { configHash: hash, n: entry.n, wins: entry.wins, winRate: rate, avgScore };
      }
    }
    return best;
  }

  suggestConfig(minSamples = 5): string | null {
    return this.suggestConfigDetail(minSamples)?.configHash ?? null;
  }

  /** 永恆覺醒：持續自我診斷 choice tree（回傳錯誤清單）。 */
  diagnose(gates: readonly ChoiceGate[]): ValidationError[] {
    return validateChoiceTree(gates);
  }

  toJSON(): SelfAwakeningSnapshot {
    const byConfig: Record<string, { n: number; wins: number; score: number }> = {};
    for (const [hash, entry] of this.byConfig) {
      byConfig[hash] = { n: entry.n, wins: entry.wins, score: entry.score };
    }
    return { samples: this.samples, wins: this.wins, byConfig };
  }

  static fromJSON(snapshot: SelfAwakeningSnapshot): SelfAwakeningMonitor {
    const monitor = new SelfAwakeningMonitor();
    monitor.samples = snapshot.samples;
    monitor.wins = snapshot.wins;
    for (const [hash, entry] of Object.entries(snapshot.byConfig)) {
      monitor.byConfig.set(hash, { n: entry.n, wins: entry.wins, score: entry.score ?? 0 });
    }
    return monitor;
  }
}
