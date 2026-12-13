/**
 * 🔮 JunAiKey CRDT Engine - 整合版
 *
 * 向量時鐘 + 場值級合併 + Soul Entity 專用 CRDT
 *
 * @version 3.0.0
 * @author DingJun Hong
 */

import type { OmniTag, SoulEntity } from './soul-entity';

// ────────────────────────────────────────
// 一、向量時鐘核心
// ────────────────────────────────────────

export type VectorClock = Record<string, number>;

/**
 * 比較兩個向量時鐘
 * @returns 'before' | 'after' | 'concurrent' | 'equal'
 */
export function compareVectorClocks(
  v1: VectorClock,
  v2: VectorClock
): 'before' | 'after' | 'concurrent' | 'equal' {
  const allNodes = new Set([...Object.keys(v1), ...Object.keys(v2)]);

  let v1Greater = false;
  let v2Greater = false;

  for (const nodeId of allNodes) {
    const c1 = v1[nodeId] || 0;
    const c2 = v2[nodeId] || 0;

    if (c1 > c2) {
      v1Greater = true;
    }
    if (c2 > c1) {
      v2Greater = true;
    }
  }

  if (!v1Greater && !v2Greater) {
    return 'equal';
  }
  if (v1Greater && !v2Greater) {
    return 'after';
  }
  if (!v1Greater && v2Greater) {
    return 'before';
  }
  return 'concurrent';
}

/**
 * 合併兩個向量時鐘 (取最大值)
 * 向量時鐘的計數器只增不減，取 max 是正確的 CRDT 語意，
 * 與一般數值欄位不同（見 mergeSoulEntities 的 LWW 說明）。
 */
export function mergeVectorClocks(v1: VectorClock, v2: VectorClock): VectorClock {
  const result: VectorClock = { ...v1 };

  for (const [nodeId, counter] of Object.entries(v2)) {
    result[nodeId] = Math.max(result[nodeId] || 0, counter);
  }

  return result;
}

/**
 * 遞增本地計數器
 */
export function incrementVectorClock(clock: VectorClock, nodeId: string): VectorClock {
  return {
    ...clock,
    [nodeId]: (clock[nodeId] || 0) + 1
  };
}

// ────────────────────────────────────────
// 二、Soul Entity CRDT 合併
// ────────────────────────────────────────

export interface MergeResult {
  merged: MergeableSoulEntity;
  conflicts: Conflict[];
  strategy: 'causal' | 'field-level' | 'lww';
}

export interface Conflict {
  field: string;
  value1: unknown;
  value2: unknown;
  resolution: 'auto' | 'manual';
  resolvedValue: unknown;
}

/**
 * 卡牌數值欄位（牌面層 OmniCardFace 的費用 / 攻 / 防 / 忠誠度）。
 *
 * SoulEntity 本身沒有這些欄位；當 entity 帶著卡牌數值一起同步時，
 * 它們會出現在 entity 上。這些欄位絕對不能用 Math.max 合併：
 * 平衡調整把費用 5→3、攻 7→4 是合法的「調降」，max 會讓數值只升不降，
 * 把舊的高數值永久黏住。因此一律 LWW，以 metadata.updatedAt 為準。
 */
export const CARD_NUMERIC_FIELDS = [
  'costCpu',
  'costDataThreads',
  'atk',
  'hp',
  'loyalty'
] as const;

export type CardNumericField = (typeof CARD_NUMERIC_FIELDS)[number];

/** 可帶卡牌數值欄位一起合併的 SoulEntity */
export type MergeableSoulEntity = SoulEntity & Partial<Record<CardNumericField, number>>;

/**
 * LWW 勝者判定：updatedAt 較新者勝；
 * 時間戳相同時以 lastModifiedBy 字典序較大者勝，
 * 保證 merge(a, b) 與 merge(b, a) 收斂到同一結果（交換律）。
 */
function pickLwwWinner(
  entity1: MergeableSoulEntity,
  entity2: MergeableSoulEntity
): MergeableSoulEntity {
  if (entity2.metadata.updatedAt !== entity1.metadata.updatedAt) {
    return entity2.metadata.updatedAt > entity1.metadata.updatedAt ? entity2 : entity1;
  }
  if (entity2.metadata.lastModifiedBy !== entity1.metadata.lastModifiedBy) {
    return entity2.metadata.lastModifiedBy > entity1.metadata.lastModifiedBy ? entity2 : entity1;
  }
  return entity1;
}

/**
 * 合併兩個 Soul Entity
 *
 * 策略:
 * 1. 如果有因果關係 → 採用較新的 (causal)
 * 2. 如果並行寫入 → 場值級合併 (field-level)
 * 3. 純量欄位（字串 / 列舉 / 數字，含卡牌 costCpu / atk / hp / loyalty）
 *    → LWW (Last-Write-Wins)，以 metadata.updatedAt 為準，
 *    不取 Math.max，避免數值只升不降
 * 4. tags → OR-Set 聯集合併
 */
export function mergeSoulEntities(
  entity1: MergeableSoulEntity,
  entity2: MergeableSoulEntity
): MergeResult {
  const comparison = compareVectorClocks(entity1.vectorClock, entity2.vectorClock);
  const conflicts: Conflict[] = [];

  // 情況 1: 有因果關係 → 直接採用較新的
  if (comparison === 'before') {
    return { merged: { ...entity2 }, conflicts: [], strategy: 'causal' };
  }
  if (comparison === 'after') {
    return { merged: { ...entity1 }, conflicts: [], strategy: 'causal' };
  }
  if (comparison === 'equal') {
    return { merged: { ...entity1 }, conflicts: [], strategy: 'causal' };
  }

  // 情況 2: 並行寫入 → 場值級合併
  const winner = pickLwwWinner(entity1, entity2);

  const merged: MergeableSoulEntity = {
    ...winner,
    vectorClock: mergeVectorClocks(entity1.vectorClock, entity2.vectorClock),
    metadata: {
      ...winner.metadata,
      // updatedAt 是時間戳，取 max 代表「最後修改時間」，語意正確
      updatedAt: Math.max(entity1.metadata.updatedAt, entity2.metadata.updatedAt),
      lastModifiedBy: winner.metadata.lastModifiedBy
    }
  };

  // 逐欄位比較合併：SoulEntity 純量欄位 + 卡牌數值欄位
  const fieldsToMerge: string[] = [
    'chapterId',
    'title',
    'subtitle',
    'content',
    'summary',
    'status',
    ...CARD_NUMERIC_FIELDS
  ];

  const record1 = entity1 as Record<string, unknown>;
  const record2 = entity2 as Record<string, unknown>;
  const mergedRecord = merged as Record<string, unknown>;
  const winnerRecord = winner as Record<string, unknown>;

  for (const field of fieldsToMerge) {
    const val1 = record1[field];
    const val2 = record2[field];

    if (val1 === val2) {
      continue;
    }
    // 兩邊都沒有這個欄位（例如非單位卡沒有 atk）→ 不算衝突
    if (val1 === undefined && val2 === undefined) {
      continue;
    }

    // LWW：勝者那邊的值就是結果；勝者沒有值時保留另一邊已定義的值，
    // 避免「較新但沒帶欄位」把既有數值清掉。
    const winnerValue = winnerRecord[field];
    const resolvedValue =
      winnerValue !== undefined ? winnerValue : winner === entity1 ? val2 : val1;

    conflicts.push({
      field,
      value1: val1,
      value2: val2,
      resolution: 'auto',
      resolvedValue
    });

    mergedRecord[field] = resolvedValue;

    // 記錄變更歷史
    if (!merged.fieldHistory) {
      merged.fieldHistory = {};
    }
    const history = merged.fieldHistory[field] || [];
    history.push({
      value: resolvedValue,
      timestamp: Date.now(),
      nodeId: 'crdt-merge',
      operation: 'update'
    });
    merged.fieldHistory[field] = history;
  }

  // 合併 tags (OR-Set 策略)
  const allTags = new Map<string, OmniTag>();
  for (const tag of entity1.metadata.tags) {
    const key = `${tag.domain}:${tag.category}`;
    allTags.set(key, tag);
  }
  for (const tag of entity2.metadata.tags) {
    const key = `${tag.domain}:${tag.category}`;
    if (!allTags.has(key)) {
      allTags.set(key, tag);
    }
  }
  merged.metadata.tags = Array.from(allTags.values());

  return {
    merged,
    conflicts,
    strategy: 'field-level'
  };
}

// ────────────────────────────────────────
// 三、文字操作轉換 (OT)
// ────────────────────────────────────────

export type TextOperation =
  | { type: 'insert'; position: number; text: string }
  | { type: 'delete'; position: number; length: number }
  | { type: 'retain'; length: number };

/**
 * 轉換兩個並行的文字操作
 */
export function transformOperations(
  op1: TextOperation,
  op2: TextOperation
): { op1: TextOperation; op2: TextOperation } {
  if (op1.type === 'insert' && op2.type !== 'retain') {
    if (op2.position >= op1.position) {
      return {
        op1,
        op2: { ...op2, position: op2.position + op1.text.length }
      };
    }
  }

  if (op1.type === 'delete' && op2.type !== 'retain') {
    if (op2.position >= op1.position + op1.length) {
      return {
        op1,
        op2: { ...op2, position: op2.position - op1.length }
      };
    }
    if (op2.position >= op1.position) {
      if (op2.type === 'delete') {
        return {
          op1,
          op2: { ...op2, position: op1.position, length: Math.max(0, op2.length - op1.length) }
        };
      }
      return {
        op1,
        op2: { ...op2, position: op1.position }
      };
    }
  }

  return { op1, op2 };
}

/**
 * 應用文字操作到內容
 */
export function applyTextOperation(text: string, operation: TextOperation): string {
  switch (operation.type) {
    case 'insert':
      return text.slice(0, operation.position) + operation.text + text.slice(operation.position);
    case 'delete':
      return text.slice(0, operation.position) + text.slice(operation.position + operation.length);
    case 'retain':
      return text;
  }
}

// ────────────────────────────────────────
// 四、CRDT 狀態管理
// ────────────────────────────────────────

export interface CRDTState {
  nodeId: string;
  vectorClock: VectorClock;
  pendingOps: TextOperation[];
  syncedOps: TextOperation[];
}

export class CRDTManager {
  private state: CRDTState;

  constructor(nodeId: string) {
    this.state = {
      nodeId,
      vectorClock: {},
      pendingOps: [],
      syncedOps: []
    };
  }

  /**
   * 本地編輯操作
   */
  edit(position: number, text: string): TextOperation {
    const op: TextOperation = {
      type: 'insert',
      position,
      text
    };

    this.state.pendingOps.push(op);
    this.state.vectorClock = incrementVectorClock(this.state.vectorClock, this.state.nodeId);

    return op;
  }

  /**
   * 接收遠端操作
   */
  receiveRemoteOp(remoteOp: TextOperation, remoteClock: VectorClock): TextOperation {
    // 轉換操作
    let transformedOp = remoteOp;
    for (const localOp of this.state.pendingOps) {
      const result = transformOperations(localOp, transformedOp);
      transformedOp = result.op2;
    }

    // 更新向量時鐘
    this.state.vectorClock = mergeVectorClocks(this.state.vectorClock, remoteClock);

    return transformedOp;
  }

  /**
   * 同步完成
   */
  markSynced(): void {
    this.state.syncedOps.push(...this.state.pendingOps);
    this.state.pendingOps = [];
  }

  /**
   * 取得當前狀態
   */
  getState(): CRDTState {
    return { ...this.state };
  }

  /**
   * 取得向量時鐘
   */
  getVectorClock(): VectorClock {
    return { ...this.state.vectorClock };
  }
}
