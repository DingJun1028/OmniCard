/**
 * 🔮 JunAiKey OmniCard Face - 牌面參數 v2
 *
 * 牌面層（FaceCard）：印得出來的參數，約 22 個欄位。
 * 與資料層（CardDefinition，見 omni-card.ts）與對局狀態
 * （CardInstance，位置 / 狀態 / 場上數值變化）分開。
 *
 * 風格與 src/soul-entity.ts 一致：TypeBox 定義 + AOT 驗證器。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { Type, Static } from '@sinclair/typebox';
import { TypeCompiler } from '@sinclair/typebox/compiler';

// ────────────────────────────────────────
// 一、基礎型別定義（與 soul-entity.ts 相同模式）
// ────────────────────────────────────────

/**
 * UUID 格式
 *
 * 注意：TypeBox 0.34 的 FormatRegistry 預設未註冊 'uuid'，編譯器遇到
 * 未註冊的 format 會直接拋錯（`Unknown format 'uuid'`），導致
 * validateOmniCardFace / createOmniCardFace 對任何卡都失敗。
 * 此處不寫 `format: 'uuid'`，只留 pattern——pattern 已完整限定
 * UUID 字形，驗證行為不變。
 */
const UUIDSchema = Type.String({
  pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
});

/**
 * 章節 ID 格式 (CH01 ~ CH99)
 */
const ChapterIdSchema = Type.String({
  pattern: '^CH\\d{2}$'
});

/**
 * 卡牌編號格式，例如 DC01-001、OMNI-CORE-01
 */
const CardIdSchema = Type.String({
  pattern: '^[A-Z0-9]+-[A-Z0-9-]+$'
});

// ────────────────────────────────────────
// 二、統一枚舉（v2 定版）
// ────────────────────────────────────────

/**
 * 牌面類型，13 種。瞬間 / 巫術合併進法術（用 timing 區分），
 * 裝備合併進神器（用 subtype 區分）。
 * trap 陷阱：蓋放的隱藏卡，由對手行動觸發；environment 環境：
 * 持續影響全場的地形／場域卡。兩者皆無攻 / 防 / 忠誠度。
 */
export const CardTypeSchema = Type.Union([
  Type.Literal('resource'),
  Type.Literal('unit'),
  Type.Literal('spell'),
  Type.Literal('artifact'),
  Type.Literal('enchantment'),
  Type.Literal('junaikey'),
  Type.Literal('land'),
  Type.Literal('token'),
  Type.Literal('event'),
  Type.Literal('problem-situation'),
  Type.Literal('problem-resolution'),
  Type.Literal('trap'),
  Type.Literal('environment')
]);
export type CardType = Static<typeof CardTypeSchema>;

/**
 * 稀有度，7 級。
 * 顯示對照：C = common、R = rare、SR = epic、SSR = mythic、
 * UR = mythic 異畫、SEC = cosmic。
 */
export const CardRaritySchema = Type.Union([
  Type.Literal('common'),
  Type.Literal('uncommon'),
  Type.Literal('rare'),
  Type.Literal('epic'),
  Type.Literal('legendary'),
  Type.Literal('mythic'),
  Type.Literal('cosmic')
]);
export type CardRarity = Static<typeof CardRaritySchema>;

/** 顯示稀有度代號對照表 */
export const RARITY_DISPLAY_MAP: Record<string, CardRarity> = {
  C: 'common',
  R: 'rare',
  SR: 'epic',
  SSR: 'mythic',
  UR: 'mythic',
  SEC: 'cosmic'
};

/**
 * 元素，12 種：火水土風雷光暗金木時空靈
 */
export const Element12Schema = Type.Union([
  Type.Literal('fire'),
  Type.Literal('water'),
  Type.Literal('earth'),
  Type.Literal('wind'),
  Type.Literal('thunder'),
  Type.Literal('light'),
  Type.Literal('dark'),
  Type.Literal('gold'),
  Type.Literal('wood'),
  Type.Literal('time'),
  Type.Literal('space'),
  Type.Literal('spirit')
]);
export type CardElement = Static<typeof Element12Schema>;

export const ELEMENT_ZH: Record<CardElement, string> = {
  fire: '火',
  water: '水',
  earth: '土',
  wind: '風',
  thunder: '雷',
  light: '光',
  dark: '暗',
  gold: '金',
  wood: '木',
  time: '時',
  space: '空',
  spirit: '靈'
};

/**
 * 框色，僅管 UI，不影響玩法。不是元素。
 */
export const CardColorSchema = Type.Union([
  Type.Literal('colorless'),
  Type.Literal('white'),
  Type.Literal('blue'),
  Type.Literal('black'),
  Type.Literal('red'),
  Type.Literal('green'),
  Type.Literal('golden'),
  Type.Literal('prismatic')
]);
export type CardColor = Static<typeof CardColorSchema>;

/** 關鍵字，最多 3 個 */
export const KeywordSchema = Type.Union([
  Type.Literal('dash'),
  Type.Literal('first-strike'),
  Type.Literal('slipstream'),
  Type.Literal('piercing'),
  Type.Literal('shroud'),
  Type.Literal('taunt'),
  Type.Literal('flying'),
  Type.Literal('agile')
]);
export type CardKeyword = Static<typeof KeywordSchema>;

/** 觸發時機 */
export const TriggerSchema = Type.Union([
  Type.Literal('none'),
  Type.Literal('deploy'),
  Type.Literal('attack'),
  Type.Literal('death'),
  Type.Literal('turn-start'),
  Type.Literal('passive')
]);
export type CardTrigger = Static<typeof TriggerSchema>;

/**
 * 卡牌生命週期，與 SoulStatus 共用：
 * draft 草稿、review 審查中、approved 已批准、
 * published 已發佈（可印）、archived 已歸檔（退環境）
 */
export const SoulStatusSchema = Type.Union([
  Type.Literal('draft'),
  Type.Literal('review'),
  Type.Literal('approved'),
  Type.Literal('published'),
  Type.Literal('archived')
]);
export type SoulStatus = Static<typeof SoulStatusSchema>;

// ────────────────────────────────────────
// 三、OmniCardFace 主體 Schema
// ────────────────────────────────────────

export const OmniCardFaceSchema = Type.Object(
  {
    soulId: UUIDSchema,
    cardId: CardIdSchema,
    chapterId: ChapterIdSchema,
    name: Type.String({ minLength: 1, maxLength: 20 }),
    subtitle: Type.Optional(Type.String({ maxLength: 30 })),
    type: CardTypeSchema,
    rarity: CardRaritySchema,
    element: Element12Schema,
    color: CardColorSchema,
    faction: Type.String({ minLength: 1, maxLength: 50 }),
    costCpu: Type.Integer({ minimum: 0, maximum: 10 }),
    costDataThreads: Type.Integer({ minimum: 0, maximum: 3, default: 0 }),
    costAlt: Type.Optional(Type.String({ maxLength: 50 })),
    atk: Type.Optional(Type.Integer({ minimum: 0, maximum: 7 })),
    hp: Type.Optional(Type.Integer({ minimum: 0, maximum: 7 })),
    loyalty: Type.Optional(Type.Integer({ minimum: 0, maximum: 10 })),
    keywords: Type.Array(KeywordSchema, { maxItems: 3 }),
    trigger: Type.Optional(TriggerSchema),
    effectId: Type.Optional(
      Type.String({ pattern: '^EFFECT_[A-Z0-9_]+$' })
    ),
    rulesText: Type.String({ maxLength: 120 }),
    flavorText: Type.Optional(Type.String({ maxLength: 200 })),
    tags: Type.Array(Type.String({ minLength: 1, maxLength: 50 }), {
      maxItems: 4
    }),
    status: SoulStatusSchema,
    version: Type.String({ pattern: '^\\d+\\.\\d+\\.\\d+$' })
  },
  {
    $id: 'OmniCardFace',
    title: 'OmniCard Face',
    description: 'JunAiKey 萬能卡牌牌面參數 v2'
  }
);

export type OmniCardFace = Static<typeof OmniCardFaceSchema>;

// ────────────────────────────────────────
// 四、AOT 驗證器 + 跨欄位檢查
// ────────────────────────────────────────

export const OmniCardFaceValidator = TypeCompiler.Compile(OmniCardFaceSchema);

/**
 * 驗證一張牌面。先跑 TypeBox，再跑跨欄位規則。
 */
export function validateOmniCardFace(entity: unknown): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!OmniCardFaceValidator.Check(entity)) {
    for (const e of OmniCardFaceValidator.Errors(entity)) {
      errors.push(`${e.path}: ${e.message}`);
    }
    return { valid: false, errors };
  }

  const face = entity as OmniCardFace;

  // JunAiKey 卡：必須有忠誠度，且不能有攻 / 防
  if (face.type === 'junaikey') {
    if (face.loyalty === undefined) {
      errors.push('loyalty: JunAiKey 卡必須有 loyalty');
    }
    if (face.atk !== undefined || face.hp !== undefined) {
      errors.push('atk/hp: JunAiKey 卡不能有 atk/hp');
    }
  }

  // 單位卡：必須有攻與防
  if (face.type === 'unit') {
    if (face.atk === undefined || face.hp === undefined) {
      errors.push('atk/hp: 單位卡必須有 atk 與 hp');
    }
  }

  // 法術卡、陷阱卡、環境卡：不能有攻 / 防 / 忠誠度
  if (
    face.type === 'spell' ||
    face.type === 'trap' ||
    face.type === 'environment'
  ) {
    if (
      face.atk !== undefined ||
      face.hp !== undefined ||
      face.loyalty !== undefined
    ) {
      errors.push(
        'atk/hp/loyalty: 法術／陷阱／環境卡不能有 atk/hp/loyalty'
      );
    }
  }

  // 關鍵字不可重複
  if (new Set(face.keywords).size !== face.keywords.length) {
    errors.push('keywords: 關鍵字不可重複');
  }

  return { valid: errors.length === 0, errors };
}

// ────────────────────────────────────────
// 五、工廠函式
// ────────────────────────────────────────

/**
 * 建立一張新的牌面。soulId、status、version 有預設值，
 * 其餘欄位由呼叫端提供；建立後立即驗證，失敗就丟錯。
 */
export function createOmniCardFace(
  input: Omit<OmniCardFace, 'soulId' | 'status' | 'version'> & {
    soulId?: string;
    status?: SoulStatus;
    version?: string;
  }
): OmniCardFace {
  const face: OmniCardFace = {
    soulId: input.soulId ?? crypto.randomUUID(),
    status: input.status ?? 'draft',
    version: input.version ?? '1.0.0',
    costDataThreads: input.costDataThreads ?? 0,
    keywords: input.keywords ?? [],
    tags: input.tags ?? [],
    ...input
  } as OmniCardFace;

  const result = validateOmniCardFace(face);
  if (!result.valid) {
    throw new Error(`OmniCardFace 驗證失敗：${result.errors.join(', ')}`);
  }

  return face;
}

// ────────────────────────────────────────
// 六、平衡計算
// ────────────────────────────────────────

/** 關鍵字權重 */
export const KEYWORD_WEIGHTS: Record<CardKeyword, number> = {
  dash: 1.0,
  'first-strike': 0.8,
  shroud: 1.2,
  piercing: 0.7,
  slipstream: 0.5,
  taunt: 0.6,
  flying: 0.5,
  agile: 0.5
};

/**
 * 強度值 = atk + hp + 關鍵字權重總和。
 * 例如荷米斯 3/3 + 速攻 1.0 + 先攻 0.8 = 7.8。
 */
export function calculatePowerBudget(face: OmniCardFace): number {
  const keywordValue = (face.keywords ?? []).reduce(
    (sum, keyword) => sum + (KEYWORD_WEIGHTS[keyword] ?? 0),
    0
  );
  return (face.atk ?? 0) + (face.hp ?? 0) + keywordValue;
}

/**
 * 估算費用 = ceil(強度值 / 2)。
 * 荷米斯 7.8 / 2 = 3.9，估算為 4，實際定價 3 費是節奏核心的刻意偏強。
 */
export function estimateCost(face: OmniCardFace): number {
  return Math.ceil(calculatePowerBudget(face) / 2);
}

// ────────────────────────────────────────
// 七、SoulEntity 對應
// ────────────────────────────────────────

export interface SoulEntityLike {
  id: string;
  chapterId: string;
  title: string;
  subtitle?: string;
  content: string;
  summary?: string;
  status: SoulStatus;
  metadata?: { version?: string };
}

/**
 * 把 SoulEntity 對應成牌面：
 * title -> name、summary -> flavorText、content -> rulesText、
 * chapterId、status 直接沿用。SoulEntity 沒有 cardId、type、
 * rarity、element、cost 等牌面欄位，必須由 overrides 補上。
 */
export function mapSoulEntityToCardFace(
  entity: SoulEntityLike,
  overrides: Omit<
    OmniCardFace,
    'soulId' | 'chapterId' | 'name' | 'subtitle' | 'rulesText' | 'flavorText' | 'status' | 'version'
  > & { version?: string }
): OmniCardFace {
  return createOmniCardFace({
    soulId: entity.id,
    chapterId: entity.chapterId,
    name: entity.title.slice(0, 20),
    subtitle: entity.subtitle?.slice(0, 30),
    rulesText: entity.content.slice(0, 120),
    flavorText: entity.summary?.slice(0, 200),
    status: entity.status,
    version: overrides.version ?? entity.metadata?.version ?? '1.0.0',
    ...overrides
  } as OmniCardFace);
}

console.log('✅ JunAiKey OmniCard Face 模組已載入 (v2.0.0)');
