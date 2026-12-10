/**
 * 🔮 JunAiKey Temporal Workflow - Soul Entity 同步
 * 
 * 分散式工作流：處理多用戶協作時的 CRDT 同步、衝突解決、證據上鏈
 * 
 * @version 3.0.0
 * @author DingJun Hong
 */

import { proxyActivities, sleep } from '@temporalio/workflow';
import type * as activities from './activities';

const { 
  validateSoulEntityActivity,
  mergeConflictingEntitiesActivity,
  storeToEvidenceVaultActivity,
  calculateMerkleRootActivity,
  notifyCollaboratorsActivity
} = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 minutes',
  retry: {
    initialInterval: '1s',
    backoffCoefficient: 2,
    maximumAttempts: 3
  }
});

export interface SoulSyncWorkflowParams {
  entityId: string;
  userId: string;
  operation: 'create' | 'update' | 'delete';
  payload: any;
  vectorClock: Record<string, number>;
}

export interface SoulSyncWorkflowResult {
  success: boolean;
  entityId: string;
  newVersion: string;
  merkleRoot?: string;
  conflictsResolved: number;
  fiveTCompliant: boolean;
}

/**
 * Soul Entity 同步工作流
 * 
 * 流程:
 * 1. 驗證輸入 (TypeBox AOT)
 * 2. 檢測衝突 (向量時鐘比較)
 * 3. CRDT 合併 (場值級合併)
 * 4. 5T 合規驗證
 * 5. 計算 Merkle Root
 * 6. 儲存到 Evidence Vault
 * 7. 通知協作者
 */
export async function soulSyncWorkflow(
  params: SoulSyncWorkflowParams
): Promise<SoulSyncWorkflowResult> {
  const { entityId, userId, operation, payload, vectorClock } = params;
  
  console.log(`[Workflow] 開始同步：${operation} ${entityId} by ${userId}`);
  
  // Step 1: 驗證 Soul Entity
  const validationResult = await validateSoulEntityActivity(payload);
  if (!validationResult.valid) {
    throw new Error(`驗證失敗：${validationResult.errors.join(', ')}`);
  }
  
  // Step 2: 檢測並解決衝突
  let conflictsResolved = 0;
  if (operation === 'update') {
    const mergeResult = await mergeConflictingEntitiesActivity(entityId, payload, vectorClock);
    conflictsResolved = mergeResult.conflicts.length;
    
    if (mergeResult.conflicts.length > 0) {
      console.log(`[Workflow] 解決 ${conflictsResolved} 個衝突`);
    }
  }
  
  // Step 3: 5T 協議驗證
  const fiveTCheck = await validateSoulEntityActivity({
    ...payload,
    checkFiveT: true
  });
  
  if (!fiveTCheck.fiveTCompliant) {
    throw new Error('5T 協議驗證失敗');
  }
  
  // Step 4: 計算 Merkle Root (不可篡改證據)
  const merkleRoot = await calculateMerkleRootActivity({
    entityId,
    content: payload.content,
    vectorClock,
    timestamp: Date.now()
  });
  
  // Step 5: 儲存到 Evidence Vault
  const vaultResult = await storeToEvidenceVaultActivity({
    entityId,
    merkleRoot,
    fiveTCompliant: true,
    metadata: {
      operation,
      userId,
      version: payload.metadata.version
    }
  });
  
  // Step 6: 通知協作者 (非同步)
  await notifyCollaboratorsActivity({
    entityId,
    operation,
    userId,
    newVersion: payload.metadata.version
  });
  
  console.log(`[Workflow] 同步完成：${entityId} v${payload.metadata.version}`);
  
  return {
    success: true,
    entityId,
    newVersion: payload.metadata.version,
    merkleRoot,
    conflictsResolved,
    fiveTCompliant: true
  };
}

/**
 * 批量同步工作流 (處理多個实体)
 */
export async function bulkSoulSyncWorkflow(
  params: Array<SoulSyncWorkflowParams>
): Promise<Array<SoulSyncWorkflowResult>> {
  console.log(`[Workflow] 開始批量同步：${params.length} 個實體`);
  
  const results: Array<SoulSyncWorkflowResult> = [];
  
  // 並行處理 (限制同時執行數量)
  const batchSize = 5;
  for (let i = 0; i < params.length; i += batchSize) {
    const batch = params.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(param => soulSyncWorkflow(param))
    );
    results.push(...batchResults);
    
    console.log(`[Workflow] 完成批次 ${Math.floor(i / batchSize) + 1}`);
  }
  
  return results;
}

/**
 * 定時同步工作流 (每 N 分鐘執行)
 */
export async function scheduledSoulSyncWorkflow(
  intervalMinutes: number = 5
): Promise<void> {
  console.log(`[Workflow] 啟動定時同步：每 ${intervalMinutes} 分鐘`);
  
  while (true) {
    // 取得待同步實體
    // const pendingEntities = await getPendingSyncEntitiesActivity();
    
    // if (pendingEntities.length > 0) {
    //   await bulkSoulSyncWorkflow(pendingEntities);
    // }
    
    await sleep(`${intervalMinutes}m`);
  }
}
