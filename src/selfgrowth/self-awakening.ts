import { validateChoiceTree } from "../validation/validate-choice-tree.js";
import type { ValidationError } from "../errors/validation-error.js";
import type { ChoiceGate } from "../types/gate.js";

/**
 * 永恆覺醒・自我成長（功能機制，非遊戲內機制）：
 * choice-gate 層級的自我監控學習器。
 * - 永恆覺醒：持續對 choice tree 做自我診斷（validate），並依累積樣本數晉級「覺醒等級」
 * - 自我成長：記錄 (configHash, 勝負) 樣本，自動學習勝率最高的 config 並給出優化建議
 */

export interface GrowthSample {
  configHash: string;
  won: boolean;
  score?: number;
}

export const AWAKENING_LEVELS: readonly number[] = [10, 50, 200, 1000];

export class SelfAwakeningMonitor {
  private samples = 0;
  private wins = 0;
  private readonly byConfig = new Map<string, { n: number; wins: number }>();

  /** 記錄一筆觀察樣本（自我成長的經驗值）。 */
  record(sample: GrowthSample): void {
    this.samples += 1;
    if (sample.won) {
      this.wins += 1;
    }
    const entry = this.byConfig.get(sample.configHash) ?? { n: 0, wins: 0 };
    entry.n += 1;
    if (sample.won) {
      entry.wins += 1;
    }
    this.byConfig.set(sample.configHash, entry);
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

  /** 自我成長建議：勝率最高且樣本足夠的 configHash。 */
  suggestConfig(minSamples = 5): string | null {
    let best: string | null = null;
    let bestRate = -1;
    for (const [hash, entry] of this.byConfig) {
      if (entry.n < minSamples) {
        continue;
      }
      const rate = entry.wins / entry.n;
      if (rate > bestRate) {
        bestRate = rate;
        best = hash;
      }
    }
    return best;
  }

  /** 永恆覺醒：持續自我診斷 choice tree（回傳錯誤清單）。 */
  diagnose(gates: readonly ChoiceGate[]): ValidationError[] {
    return validateChoiceTree(gates);
  }
}
