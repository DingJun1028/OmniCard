import { mergeSoulEntities } from '../crdt-engine';
import { type SoulEntity, checkFiveTCompliance, validateSoulEntity } from '../soul-entity';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  fiveTCompliant?: boolean;
}

export interface MergeResult {
  merged: SoulEntity;
  conflicts: { field: string; resolution: string }[];
}

/**
 * Activity: 驗證 Soul Entity
 */
export async function validateSoulEntityActivity(
  entity: unknown,
  checkFiveT = false
): Promise<ValidationResult> {
  const result = validateSoulEntity(entity);

  if (checkFiveT && result.valid) {
    const fiveTResult = checkFiveTCompliance(entity as SoulEntity);
    return {
      valid: result.valid,
      errors: result.errors,
      fiveTCompliant: fiveTResult.compliant
    };
  }

  return {
    valid: result.valid,
    errors: result.errors
  };
}

/**
 * Activity: 合併衝突的 Soul Entities
 */
export async function mergeConflictingEntitiesActivity(
  _entityId: string,
  newPayload: SoulEntity,
  newVectorClock: Record<string, number>
): Promise<MergeResult> {
  // TODO: 從資料庫取得現有 entity
  // const existingEntity = await db.query('soul_entities', { id: entityId });

  // 模擬現有 entity
  const existingEntity = {
    ...newPayload,
    vectorClock: { userA: 1, userB: 0 },
    metadata: { ...newPayload.metadata, updatedAt: Date.now() - 1000 }
  };

  const { merged, conflicts } = mergeSoulEntities(existingEntity, {
    ...newPayload,
    vectorClock: newVectorClock
  });

  return {
    merged,
    conflicts: conflicts.map(c => ({
      field: c.field,
      resolution: c.resolution
    }))
  };
}

/**
 * Activity: 計算 Merkle Root
 */
export async function calculateMerkleRootActivity(data: {
  entityId: string;
  content: string;
  vectorClock: Record<string, number>;
  timestamp: number;
}): Promise<string> {
  const crypto = await import('node:crypto');

  const hashData = JSON.stringify({
    entityId: data.entityId,
    contentHash: crypto.createHash('sha256').update(data.content).digest('hex'),
    vectorClock: data.vectorClock,
    timestamp: data.timestamp
  });

  return crypto.createHash('sha256').update(hashData).digest('hex');
}

/**
 * Activity: 儲存到 Evidence Vault
 */
export async function storeToEvidenceVaultActivity(_data: {
  entityId: string;
  merkleRoot: string;
  fiveTCompliant: boolean;
  metadata: Record<string, unknown>;
}): Promise<{ success: boolean; vaultId: string }> {
  // TODO: 實際儲存到 Evidence Vault

  return {
    success: true,
    vaultId: `vault-${Date.now()}`
  };
}

/**
 * Activity: 通知協作者
 */
export async function notifyCollaboratorsActivity(_data: {
  entityId: string;
  operation: string;
  userId: string;
  newVersion: string;
}): Promise<void> {
  // TODO: 發送通知 (Email / LINE / WebSocket)
}

/**
 * Activity: 取得待同步實體
 */
export async function getPendingSyncEntitiesActivity(): Promise<SoulEntity[]> {
  // TODO: 從資料庫查詢待同步實體
  return [];
}
