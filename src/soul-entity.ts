/**
 * 🔮 JunAiKey Soul Entity - 整合版
 * 
 * 結合 TypeBox 驗證 + CRDT 衝突解決 + 5T 協議
 * 
 * @version 3.0.0
 * @author DingJun Hong (JunAiKey / ESG GO 第一建築師)
 */

import { Type, Static } from '@sinclair/typebox';
import { TypeCompiler } from '@sinclair/typebox/compiler';
import { Value } from '@sinclair/typebox/value';

// ────────────────────────────────────────
// 一、基礎型別定義
// ────────────────────────────────────────

/**
 * UUID 格式
 */
const UUIDSchema = Type.String({
  format: 'uuid',
  pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
});

/**
 * 章節 ID 格式 (CH01 ~ CH99)
 */
const ChapterIdSchema = Type.String({
  pattern: '^CH\\d{2}$'
});

/**
 * OmniTag 標籤格式
 */
const OmniTagSchema = Type.Object({
  domain: Type.Union([
    Type.Literal('ESG'),
    Type.Literal('SDG'),
    Type.Literal('GRI'),
    Type.Literal('SASB'),
    Type.Literal('TCFD'),
    Type.Literal('ISO'),
    Type.Literal('AI'),
    Type.Literal('TECH'),
    Type.Literal('SOUL')
  ]),
  category: Type.String({ minLength: 2, maxLength: 50 }),
  subcategory: Type.Optional(Type.String()),
  level: Type.Optional(Type.Integer({ minimum: 1, maximum: 5 }))
});

export type OmniTag = Static<typeof OmniTagSchema>;

// ────────────────────────────────────────
// 二、Soul Entity 核心 Schema
// ────────────────────────────────────────

/**
 * Soul Entity 狀態
 */
export const SoulStatusSchema = Type.Union([
  Type.Literal('draft'),      // 草稿
  Type.Literal('review'),     // 審查中
  Type.Literal('approved'),   // 已批准
  Type.Literal('published'),  // 已發佈
  Type.Literal('archived')    // 已歸檔
]);

export type SoulStatus = Static<typeof SoulStatusSchema>;

/**
 * Soul Entity 元數據
 */
export const SoulMetadataSchema = Type.Object({
  createdAt: Type.Integer(),
  updatedAt: Type.Integer(),
  createdBy: Type.String(),
  lastModifiedBy: Type.String(),
  version: Type.String({ pattern: '^\\d+\\.\\d+\\.\\d+$' }),
  language: Type.Optional(Type.String({ default: 'zh-TW' })),
  tags: Type.Array(OmniTagSchema)
});

export type SoulMetadata = Static<typeof SoulMetadataSchema>;

/**
 * Soul Entity 主體
 */
export const SoulEntitySchema = Type.Object({
  id: UUIDSchema,
  chapterId: ChapterIdSchema,
  title: Type.String({ minLength: 1, maxLength: 500 }),
  subtitle: Type.Optional(Type.String({ maxLength: 200 })),
  content: Type.String({ minLength: 1 }),
  summary: Type.Optional(Type.String({ maxLength: 500 })),
  status: SoulStatusSchema,
  metadata: SoulMetadataSchema,
  
  // CRDT 元數據
  vectorClock: Type.Record(Type.String(), Type.Integer({ minimum: 0 })),
  fieldHistory: Type.Optional(Type.Record(
    Type.String(),
    Type.Array(Type.Object({
      value: Type.Any(),
      timestamp: Type.Integer(),
      nodeId: Type.String(),
      operation: Type.Union([
        Type.Literal('create'),
        Type.Literal('update'),
        Type.Literal('delete')
      ])
    }))
  ))
}, {
  $id: 'SoulEntity',
  title: 'Soul Entity',
  description: 'JunAiKey Soul Archive 核心實體'
});

export type SoulEntity = Static<typeof SoulEntitySchema>;

// ────────────────────────────────────────
// 三、AOT 驗證器
// ────────────────────────────────────────

export const SoulEntityValidator = TypeCompiler.Compile(SoulEntitySchema);

/**
 * 驗證 Soul Entity
 */
export function validateSoulEntity(entity: unknown): { valid: boolean; errors: string[] } {
  if (!SoulEntityValidator.Check(entity)) {
    const errors = Array.from(SoulEntityValidator.Errors(entity)).map(e => ({
      path: e.path,
      value: e.value,
      message: e.message
    }));
    return { valid: false, errors: errors.map(e => `${e.path}: ${e.message}`) };
  }
  return { valid: true, errors: [] };
}

// ────────────────────────────────────────
// 四、工廠函式
// ────────────────────────────────────────

/**
 * 建立新的 Soul Entity
 */
export function createSoulEntity(
  chapterId: string,
  title: string,
  content: string,
  createdBy: string,
  overrides?: Partial<SoulEntity>
): SoulEntity {
  const now = Date.now();
  const entity: SoulEntity = {
    id: crypto.randomUUID(),
    chapterId,
    title,
    content,
    status: 'draft',
    metadata: {
      createdAt: now,
      updatedAt: now,
      createdBy,
      lastModifiedBy: createdBy,
      version: '1.0.0',
      language: 'zh-TW',
      tags: []
    },
    vectorClock: { [createdBy]: 1 },
    fieldHistory: {}
  };
  
  if (overrides) {
    Object.assign(entity, overrides);
  }
  
  // 驗證
  const result = validateSoulEntity(entity);
  if (!result.valid) {
    throw new Error(`Soul Entity 驗證失敗：${result.errors.join(', ')}`);
  }
  
  return entity;
}

/**
 * 更新 Soul Entity (帶 CRDT 追蹤)
 */
export function updateSoulEntity(
  entity: SoulEntity,
  updates: Partial<SoulEntity>,
  modifiedBy: string
): SoulEntity {
  const now = Date.now();
  const updatedEntity: SoulEntity = {
    ...entity,
    ...updates,
    metadata: {
      ...entity.metadata,
      updatedAt: now,
      lastModifiedBy: modifiedBy,
      version: incrementVersion(entity.metadata.version)
    },
    vectorClock: {
      ...entity.vectorClock,
      [modifiedBy]: (entity.vectorClock[modifiedBy] || 0) + 1
    }
  };
  
  // 記錄變更歷史
  for (const [key, value] of Object.entries(updates)) {
    if (key !== 'id' && key !== 'vectorClock' && key !== 'metadata') {
      const history = updatedEntity.fieldHistory?.[key] || [];
      history.push({
        value,
        timestamp: now,
        nodeId: modifiedBy,
        operation: entity[key] !== value ? 'update' : 'create'
      });
      if (!updatedEntity.fieldHistory) {
        updatedEntity.fieldHistory = {};
      }
      updatedEntity.fieldHistory[key] = history;
    }
  }
  
  // 驗證
  const result = validateSoulEntity(updatedEntity);
  if (!result.valid) {
    throw new Error(`Soul Entity 更新驗證失敗：${result.errors.join(', ')}`);
  }
  
  return updatedEntity;
}

/**
 * 版本號遞增
 */
function incrementVersion(version: string): string {
  const parts = version.split('.').map(Number);
  parts[2]++; // 遞增 patch version
  if (parts[2] >= 10) {
    parts[2] = 0;
    parts[1]++;
  }
  if (parts[1] >= 10) {
    parts[1] = 0;
    parts[0]++;
  }
  return parts.join('.');
}

// ────────────────────────────────────────
// 五、5T 協議驗證
// ────────────────────────────────────────

/**
 * 5T 協議檢查清單
 */
export interface FiveTCheckResult {
  traceable: boolean;      // 可溯源
  transparent: boolean;    // 可透明
  trackable: boolean;      // 可追蹤
  tangible: boolean;       // 可觸及
  trustworthy: boolean;    // 可信任
  compliant: boolean;      // 整體合規
  issues: string[];
}

/**
 * 執行 5T 協議驗證
 */
export function checkFiveTCompliance(entity: SoulEntity): FiveTCheckResult {
  const issues: string[] = [];
  
  // T1: Traceable (可溯源)
  const traceable = entity.metadata.createdBy !== undefined &&
                    entity.metadata.createdAt !== undefined &&
                    entity.fieldHistory !== undefined;
  if (!traceable) {
    issues.push('缺少溯源資訊 (creator/createdAt/fieldHistory)');
  }
  
  // T2: Transparent (可透明)
  const transparent = entity.status === 'published' || entity.status === 'approved';
  if (!transparent) {
    issues.push('尚未達到透明狀態 (需 published 或 approved)');
  }
  
  // T3: Trackable (可追蹤)
  const trackable = entity.vectorClock !== undefined &&
                    Object.keys(entity.vectorClock).length > 0;
  if (!trackable) {
    issues.push('缺少向量時鐘追蹤');
  }
  
  // T4: Tangible (可觸及)
  const tangible = entity.content.length > 0 &&
                   entity.title.length > 0;
  if (!tangible) {
    issues.push('內容或標題為空');
  }
  
  // T5: Trustworthy (可信任)
  const trustworthy = traceable && trackable && tangible &&
                      entity.metadata.version !== undefined;
  if (!trustworthy) {
    issues.push('未滿足可信賴條件');
  }
  
  const compliant = traceable && transparent && trackable && tangible && trustworthy;
  
  return {
    traceable,
    transparent,
    trackable,
    tangible,
    trustworthy,
    compliant,
    issues
  };
}

console.log('✅ JunAiKey Soul Entity 模組已載入 (v3.0.0)');
