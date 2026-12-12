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
  merged: SoulEntity;
  conflicts: Conflict[];
  strategy: 'causal' | 'field-level' | 'lww';
}

export interface Conflict {
  field: string;
  value1: any;
  value2: any;
  resolution: 'auto' | 'manual';
  resolvedValue: any;
}

/**
 * 合併兩個 Soul Entity
 *
 * 策略:
 * 1. 如果有因果關係 → 採用較新的 (causal)
 * 2. 如果並行寫入 → 場值級合併 (field-level)
 * 3. 簡單欄位 → LWW (Last-Write-Wins)
 */
export function mergeSoulEntities(entity1: SoulEntity, entity2: SoulEntity): MergeResult {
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
  console.log('[CRDT] 偵測到並行寫入，執行場值級合併');

  const merged: SoulEntity = {
    ...entity1,
    vectorClock: mergeVectorClocks(entity1.vectorClock, entity2.vectorClock),
    metadata: {
      ...entity1.metadata,
      updatedAt: Math.max(entity1.metadata.updatedAt, entity2.metadata.updatedAt),
      lastModifiedBy: entity2.metadata.lastModifiedBy
    }
  };

  // 逐欄位比較合併
  const fieldsToMerge: (keyof SoulEntity)[] = [
    'chapterId',
    'title',
    'subtitle',
    'content',
    'summary',
    'status'
  ];

  for (const field of fieldsToMerge) {
    const val1 = entity1[field];
    const val2 = entity2[field];

    if (val1 !== val2) {
      // 記錄衝突
      const conflict: Conflict = {
        field,
        value1: val1,
        value2: val2,
        resolution: 'auto',
        resolvedValue: undefined as any
      };

      // 合併策略
      if (typeof val1 === 'object' || typeof val2 === 'object') {
        // 物件欄位 → 深度合併
        conflict.resolvedValue = { ...(val1 as any), ...(val2 as any) };
      } else if (typeof val1 === 'number' && typeof val2 === 'number') {
        // 數字 → 取較大者
        conflict.resolvedValue = Math.max(val1 as number, val2 as number);
      } else {
        // 字串/列舉 → LWW (比較時間戳)
        if (entity2.metadata.updatedAt > entity1.metadata.updatedAt) {
          conflict.resolvedValue = val2;
        } else {
          conflict.resolvedValue = val1;
        }
      }

      (merged as any)[field] = conflict.resolvedValue;
      conflicts.push(conflict);

      // 記錄變更歷史
      if (!merged.fieldHistory) {
        merged.fieldHistory = {};
      }
      const history = merged.fieldHistory[field] || [];
      history.push({
        value: conflict.resolvedValue,
        timestamp: Date.now(),
        nodeId: 'crdt-merge',
        operation: 'update'
      });
      merged.fieldHistory[field] = history;
    }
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

console.log('✅ JunAiKey CRDT Engine 已載入 (v3.0.0)');
