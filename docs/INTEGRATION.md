# 🔮 JunAiKey Soul Archive 整合指南

**版本**: v3.0.0  
**最後更新**: 2026-12-10  
**作者**: DingJun Hong

---

## 📖 一、專案概述

JunAiKey Soul Archive 是 JunAiKey AI 作業系統的核心知識庫模組，整合了以下技術：

| 技術 | 用途 | 來源 |
|------|------|------|
| **TypeBox** | Schema 驗證 (AOT Compiler) | [@sinclair/typebox](../typebox-schema/) |
| **CRDT** | 衝突解決 (向量時鐘 + 場值級合併) | [crdt-conflict-resolution.ts](../typebox-schema/src/crdt-conflict-resolution.ts) |
| **SQLite WASM** | 離線儲存 | [sqlite-wasm-storage.ts](../typebox-schema/src/sqlite-wasm-storage.ts) |
| **Ollama** | 本地端 AI Agent | [ai-agent-orchestration.ts](../typebox-schema/src/ai-agent-orchestration.ts) |

---

## 🏗️ 二、架構設計

### 2.1 三層架構

```
┌─────────────────────────────────────────────┐
│           應用層 (Application)              │
│  - Next.js 15 + React 19                    │
│  - TanStack Router (全端路由)               │
│  - Tailwind CSS v4 (Bento Box UI)          │
└─────────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────────┐
│         領域層 (Domain Layer)               │
│  - Soul Entity (核心實體)                   │
│  - CRDT Engine (衝突解決)                   │
│  - 5T Protocol (合規驗證)                   │
│  - OmniTag (標籤系統)                       │
└─────────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────────┐
│         基礎層 (Infrastructure)             │
│  - SQLite WASM (本地儲存)                   │
│  - TypeBox (Schema 驗證)                    │
│  - Ollama (AI 推理)                         │
└─────────────────────────────────────────────┘
```

### 2.2 資料流程

```mermaid
graph TD
    A[使用者編輯] --> B[CRDT Manager]
    B --> C[Vector Clock 更新]
    C --> D[SQLite WASM]
    D --> E[Sync Manager]
    E --> F[遠端伺服器]
    F --> G[其他用戶]
```

---

## 🚀 三、快速開始

### 3.1 安裝依賴

```bash
cd /var/minis/shared/junaikey-soul-archive
pnpm install @sinclair/typebox
```

### 3.2 建立第一個 Soul Entity

```typescript
import { createSoulEntity, validateSoulEntity } from './src/soul-entity';

// 建立實體
const entity = createSoulEntity(
  'CH01',                    // chapterId
  '第一章：引言',            // title
  '這是第一章的內容...',     // content
  'dingjun',                 // createdBy
);

// 驗證
const result = validateSoulEntity(entity);
if (!result.valid) {
  console.error('驗證失敗:', result.errors);
} else {
  console.log('✅ Soul Entity 建立成功');
}
```

### 3.3 使用 CRDT 合併

```typescript
import { mergeSoulEntities } from './src/crdt-engine';

const { merged, conflicts, strategy } = mergeSoulEntities(entityA, entityB);

console.log(`合併策略：${strategy}`);
console.log(`衝突數量：${conflicts.length}`);
console.log('合併結果:', merged);
```

### 3.4 SQLite 操作

```typescript
import { SQLiteWASMDatabase, SoulEntitiesTable } from './src/sqlite-storage';

const db = new SQLiteWASMDatabase();
await db.initialize(':memory:');
await db.createTables(SoulEntitiesTable);

// CRUD
await db.insert('soul_entities', { id: 'uuid', title: '測試' });
const entities = await db.query('soul_entities', { status: 'draft' });
await db.update('soul_entities', 'uuid', { title: '新標題' });
await db.softDelete('soul_entities', 'uuid');
```

---

## 🧪 四、測試

```bash
# 執行所有測試
node tests/test-soul-entity.js

# 預期輸出
# ✅ 所有測試通過！Soul Archive 模組就緒。
```

---

## 📊 五、效能指標

| 指標 | 數值 | 說明 |
|------|------|------|
| **AOT 驗證效能** | 10.7x 提升 | vs JIT 驗證 |
| **CRDT 合併延遲** | <5ms | 場值級合併 |
| **SQLite 查詢** | <10ms | 1000 筆資料 |
| **離線同步** | 自動 | 網路恢復後立即同步 |

---

## 🔗 六、相關資源

- [TypeBox Schema 整合](../typebox-schema/README.md)
- [CRDT 衝突解決詳解](../typebox-schema/docs/INTEGRATION-GUIDE-2026.md#第 9 章-crdt-衝突解決)
- [SQLite WASM 實作](../typebox-schema/docs/INTEGRATION-GUIDE-2026.md#第 10 章-sqlite-wasm-本地儲存)
- [JunAiKey Dashboard](https://dingjun1028.github.io/JunAiKey-Dashboard/)

---

**授權**: MIT License  
**維護**: JunAiKey Team
