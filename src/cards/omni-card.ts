/**
 * 🔮 JunAiKey OmniCard - 資料層（CardDefinition）
 *
 * 牌面層（OmniCardFace，見 omni-card-face.ts）是印得出來的參數。
 * 這一層是資料層：在牌面之上，加上系統映射與來源資訊，
 * 供卡庫、搜尋、平衡與同步使用。不印在牌面上。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

export * from './omni-card-face';

import type { OmniCardFace } from './omni-card-face';

// ────────────────────────────────────────
// 一、系統映射（Jun.AI.Key / AIOS MECE）
// ────────────────────────────────────────

/** 三個通觀層面 */
export type OmniPlane = 'conceptual' | 'execution' | 'data';

/** 萬能同心圓 */
export type OmniRing = 'core' | 'inner' | 'middle' | 'outer' | 'expansion';

/** AI 行為五大核心 */
export type OmniCore =
  | 'perception'
  | 'cognition'
  | 'memory'
  | 'expression'
  | 'nexus';

/** 四大支柱 */
export type OmniPillar = 'simple' | 'fast' | 'stable' | 'evolving';

export interface OmniCardSystemMapping {
  /** MECE 維度，1-12 */
  meceDimension: number;
  /** 通觀層面：概念面 / 執行面 / 數據面 */
  plane: OmniPlane;
  /** 同心圓：核心層 / 內環 / 中環 / 外環 / 擴展層 */
  ring: OmniRing;
  /** 五大核心之一 */
  core: OmniCore;
  /** 四大支柱之一 */
  pillar: OmniPillar;
  /** 六式奧義之一，沒有就留空 */
  secretArt?: string;
}

// ────────────────────────────────────────
// 二、來源資訊（5T 可溯源）
// ────────────────────────────────────────

export interface OmniCardProvenance {
  /** 設計師，例如 dingjun */
  designer: string;
  /** 設計來源的 commit，例如 feat/omni-card-face-v2 */
  commit?: string;
  /** 設計師註記，例如「構築策略基礎」 */
  designerNote?: string;
}

// ────────────────────────────────────────
// 三、完整卡牌定義
// ────────────────────────────────────────

/**
 * 完整卡牌定義 = 牌面 + 系統映射 + 來源資訊。
 * 對局中的位置、狀態、血量變化屬於 CardInstance，
 * 不放在這裡，也不印在牌面上。
 */
export interface OmniCardDefinition extends OmniCardFace {
  system: OmniCardSystemMapping;
  provenance: OmniCardProvenance;
}

/** 便利別名：此倉庫的 OmniCard 即完整卡牌定義 */
export type OmniCard = OmniCardDefinition;

/**
 * 檢查系統映射是否在合法範圍內。
 * meceDimension 必須是 1-12 的整數。
 */
export function validateOmniCardSystemMapping(
  system: OmniCardSystemMapping
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (
    !Number.isInteger(system.meceDimension) ||
    system.meceDimension < 1 ||
    system.meceDimension > 12
  ) {
    errors.push('meceDimension: 必須是 1-12 的整數');
  }
  return { valid: errors.length === 0, errors };
}

console.log('✅ JunAiKey OmniCard 資料層已載入 (v2.0.0)');
