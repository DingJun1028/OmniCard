# 🔮 JunAiKey Dashboard 整合指南

**版本**: v3.0.0  
**最後更新**: 2026-12-10  
**作者**: DingJun Hong

---

## 📖 一、概述

本指南說明如何將 Soul Archive v3.0.0 整合到 JunAiKey Dashboard。

### 整合項目

| 模組 | Dashboard 位置 | 狀態 |
|------|---------------|------|
| Soul Entity | `src/entities/soul-entity.ts` | ✅ 待整合 |
| CRDT Engine | `src/engine/crdt-engine.ts` | ✅ 待整合 |
| SQLite WASM | `src/storage/sqlite-wasm.ts` | ✅ 待整合 |
| Temporal Workflow | `src/workflows/soul-sync.ts` | ✅ 待整合 |
| Evidence Vault | `src/vault/evidence-vault.ts` | ✅ 待整合 |

---

## 🏗️ 二、架構對照

### JunAiKey Dashboard 現有架構

```
JunAiKey-Dashboard/
├── src/
│   ├── entities/          # 領域實體
│   ├── engine/            # 核心引擎
│   ├── storage/           # 儲存層
│   ├── workflows/         # 工作流
│   └── vault/             # 證據庫
├── design/                # 設計系統
├── tools/                 # 開發工具
└── docs/                  # 文件
```

### Soul Archive 模組映射

```
junaikey-soul-archive/
├── src/
│   ├── soul-entity.ts     → entities/soul-entity.ts
│   ├── crdt-engine.ts     → engine/crdt-engine.ts
│   ├── sqlite-storage.ts  → storage/sqlite-wasm.ts
│   └── temporal/          → workflows/soul-sync.ts
└── docs/
    └── INTEGRATION.md     → docs/SOUL-ARCHIVE-GUIDE.md
```

---

## 🚀 三、整合步驟

### Step 1: 複製核心模組

```bash
cd /var/minis/shared

# 複製 Soul Entity
cp junaikey-soul-archive/src/soul-entity.ts \
   JunAiKey-Dashboard/src/entities/

# 複製 CRDT Engine
cp junaikey-soul-archive/src/crdt-engine.ts \
   JunAiKey-Dashboard/src/engine/

# 複製 SQLite Storage
cp junaikey-soul-archive/src/sqlite-storage.ts \
   JunAiKey-Dashboard/src/storage/sqlite-wasm.ts

# 複製 Temporal Workflows
cp -r junaikey-soul-archive/src/temporal \
      JunAiKey-Dashboard/src/workflows/soul-sync
```

### Step 2: 更新依賴

```bash
cd JunAiKey-Dashboard

# 安裝 TypeBox
pnpm add @sinclair/typebox

# 安裝 SQLite WASM
pnpm add sql.js

# 安裝 Temporal SDK (可選)
pnpm add @temporalio/client @temporalio/worker
```

### Step 3: 更新 TypeScript 設定

在 `tsconfig.json` 中加入路徑別名：

```json
{
  "compilerOptions": {
    "paths": {
      "@junaikey/soul-archive": ["./src/entities/soul-entity"],
      "@junaikey/crdt": ["./src/engine/crdt-engine"],
      "@junaikey/storage": ["./src/storage/sqlite-wasm"]
    }
  }
}
```

### Step 4: 整合到現有 API

#### 4.1 更新 Evidence Vault API

```typescript
// src/vault/evidence-vault.ts
import { validateSoulEntity, checkFiveTCompliance } from '../entities/soul-entity';
import { calculateMerkleRoot } from '../engine/crdt-engine';

export async function storeEvidence(entity: SoulEntity): Promise<EvidenceRecord> {
  // 驗證 5T 合規
  const fiveTResult = checkFiveTCompliance(entity);
  if (!fiveTResult.compliant) {
    throw new Error('5T 協議驗證失敗');
  }
  
  // 計算 Merkle Root
  const merkleRoot = await calculateMerkleRoot({
    entityId: entity.id,
    content: entity.content,
    vectorClock: entity.vectorClock,
    timestamp: Date.now()
  });
  
  // 儲存到資料庫
  return await db.insert('evidence_vault', {
    entityId: entity.id,
    merkleRoot,
    fiveTCompliant: true,
    timestamp: Date.now()
  });
}
```

#### 4.2 更新 Sync Manager

```typescript
// src/sync/manager.ts
import { mergeSoulEntities } from '../engine/crdt-engine';
import { soulSyncWorkflow } from '../workflows/soul-sync';

export class SyncManager {
  async syncEntity(entityId: string, updates: any, userId: string) {
    // 使用 CRDT 合併
    const existing = await this.db.query('soul_entities', { id: entityId });
    const { merged, conflicts } = mergeSoulEntities(existing, updates);
    
    // 觸發 Temporal 工作流
    const result = await soulSyncWorkflow({
      entityId,
      userId,
      operation: 'update',
      payload: merged,
      vectorClock: merged.vectorClock
    });
    
    return result;
  }
}
```

### Step 5: 更新 Dashboard UI

#### 5.1 新增 Soul Entity 管理頁面

```tsx
// src/pages/soul-entities.tsx
import SoulEntityList from '@junaikey/soul-archive/examples/nextjs-integration/src/components/SoulEntityList';

export default function SoulEntitiesPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Soul Archive 知識庫</h1>
      <SoulEntityList 
        onEntityClick={(entity) => {
          // 開啟編輯器
          router.push(`/soul-entities/${entity.id}`);
        }}
      />
    </div>
  );
}
```

#### 5.2 新增 5T 合規儀表板

```tsx
// src/pages/compliance-dashboard.tsx
export default function ComplianceDashboard() {
  const { data: entities } = useSoulEntities();
  
  const complianceStats = useMemo(() => {
    const total = entities.length;
    const compliant = entities.filter(e => e.fiveTCompliant).length;
    return { total, compliant, rate: compliant / total };
  }, [entities]);
  
  return (
    <BentoGrid>
      <BentoCard title="5T 合規率">
        <ProgressBar value={complianceStats.rate} />
        <span>{(complianceStats.rate * 100).toFixed(1)}%</span>
      </BentoCard>
      {/* 其他指標 */}
    </BentoGrid>
  );
}
```

---

## 🧪 四、測試策略

### 4.1 單元測試

```typescript
// tests/soul-entity.test.ts
import { validateSoulEntity, createSoulEntity } from '../src/entities/soul-entity';

describe('Soul Entity', () => {
  it('should create valid entity', () => {
    const entity = createSoulEntity('CH01', '標題', '內容', 'dingjun');
    const result = validateSoulEntity(entity);
    expect(result.valid).toBe(true);
  });
});
```

### 4.2 整合測試

```typescript
// tests/integration/sync-workflow.test.ts
import { soulSyncWorkflow } from '../src/workflows/soul-sync';

describe('Soul Sync Workflow', () => {
  it('should sync entity with CRDT merge', async () => {
    const result = await soulSyncWorkflow({
      entityId: 'test-123',
      userId: 'dingjun',
      operation: 'update',
      payload: { /* ... */ },
      vectorClock: { dingjun: 1 }
    });
    
    expect(result.success).toBe(true);
    expect(result.conflictsResolved).toBe(0);
  });
});
```

---

## 📊 五、效能指標

| 指標 | 目標值 | 測量方式 |
|------|--------|----------|
| AOT 驗證延遲 | <1ms | `performance.now()` |
| CRDT 合併時間 | <5ms | Temporal Activity Duration |
| SQLite 查詢 | <10ms | Query Execution Time |
| 5T 合規檢查 | <2ms | Validation Function |
| Merkle Root 計算 | <3ms | Crypto Hash Time |

---

## 🔗 六、相關資源

- [Soul Archive README](../../README.md)
- [TypeBox Schema 整合](../typebox-schema/README.md)
- [Temporal.io Documentation](https://docs.temporal.io/)
- [JunAiKey Dashboard](https://dingjun1028.github.io/JunAiKey-Dashboard/)

---

**授權**: MIT License  
**維護**: JunAiKey Team
