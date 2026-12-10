# 🔮 Temporal.io 分散式工作流範例

## 📖 概述

本範例展示如何使用 Temporal.io 實現 JunAiKey Soul Archive 的分散式同步工作流。

### 核心功能

- ✅ **分散式同步**: 多用戶協作時的自動衝突解決
- ✅ **可靠重試**: 失敗自動重試 (指數退後)
- ✅ **定時任務**: 每 N 分鐘自動同步待處理實體
- ✅ **批量處理**: 並行處理多個實體同步
- ✅ **證據上鏈**: Merkle Root 計算與 Evidence Vault 儲存

## 🚀 快速開始

### 1. 啟動 Temporal 基礎設施

```bash
cd examples/temporal-workflows
docker-compose up -d
```

訪問 Temporal UI: http://localhost:8233

### 2. 啟動 Worker

```bash
# 安裝依賴
pnpm install @temporalio/sdk

# 啟動 Worker
npx ts-node ../../src/temporal/worker.ts
```

### 3. 觸發工作流

```typescript
import { Client } from '@temporalio/client';
import { soulSyncWorkflow } from '../../src/temporal/soul-sync-workflow';

const client = await Client.connect('localhost:7233');

const handle = await client.workflow.start(soulSyncWorkflow, {
  args: [{
    entityId: 'uuid-123',
    userId: 'dingjun',
    operation: 'update',
    payload: { /* Soul Entity */ },
    vectorClock: { dingjun: 2 }
  }],
  taskQueue: 'junaikey-soul-archive',
  workflowId: `soul-sync-uuid-123-${Date.now()}`
});

const result = await handle.result();
console.log('同步結果:', result);
```

## 📊 工作流類型

| 工作流 | 用途 | 參數 |
|--------|------|------|
| `soulSyncWorkflow` | 單一實體同步 | entityId, userId, operation, payload |
| `bulkSoulSyncWorkflow` | 批量同步 | Array<SoulSyncParams> |
| `scheduledSoulSyncWorkflow` | 定時同步 | intervalMinutes |

## 🔧 架構圖

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Client    │────▶│ Temporal     │────▶│   Worker    │
│ (Next.js)   │     │ Server       │     │ (Node.js)   │
└─────────────┘     └──────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ PostgreSQL   │
                    │ (持久化)     │
                    └──────────────┘
```

## 📚 相關資源

- [Temporal.io Documentation](https://docs.temporal.io/)
- [JunAiKey Soul Archive](../../README.md)
- [Evidence Vault API](../../docs/EVIDENCE-VAULT.md)

---

**授權**: MIT License  
**維護**: JunAiKey Team
