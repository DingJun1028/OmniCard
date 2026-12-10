# 🔮 JunAiKey Soul Archive

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Test Status](https://img.shields.io/badge/tests-16%20passed-brightgreen)]()
[![BiomeJS](https://img.shields.io/badge/BiomeJS-98%20rules-green)](https://biomejs.dev/)
[![npm version](https://img.shields.io/badge/version-3.0.0-blue)]()

**版本**: v3.0.0  
**最後更新**: 2026-12-10  
**建築師**: [DingJun Hong](mailto:dingjun1028@gmail.com)  
**授權**: MIT License

---

## 📖 專案概述

JunAiKey Soul Archive 是 JunAiKey AI 作業系統的核心知識庫模組，採用 **離線優先架構** 與 **CRDT 衝突解決** 機制，確保多用戶協作時的資料一致性與完整性。

### ✨ 核心特性

| 特性 | 說明 |
|------|------|
| 🚀 **離線優先** | SQLite WASM 本地儲存，支援完全離線運作 |
| 🔄 **CRDT 衝突解決** | 向量時鐘 + 場值級合併，保留所有用戶意圖 |
| 🛡️ **5T 協議** | Traceable, Transparent, Trackable, Tangible, Trustworthy |
| ⚡ **TypeBox AOT** | 驗證效能提升 10.7x |
| 🤖 **多代理協作** | Ollama 本地端 AI Agent 編排 |
| 🔐 **不可篡改證據** | Evidence Vault + Merkle Tree |

---

## 🚀 快速開始

### 安裝依賴

```bash
pnpm install
```

### 執行測試

```bash
pnpm test
# 或
node tests/test-soul-entity.js
```

### 編譯 TypeScript

```bash
pnpm build
```

### 程式碼檢查

```bash
pnpm lint      # BiomeJS 檢查
pnpm lint:fix  # 自動修復
pnpm typecheck # TypeScript 型別檢查
```

---

## 🏗️ 技術架構

```
┌─────────────────────────────────────────────┐
│           應用層 (Application)              │
│  Next.js 15 + React 19 + TanStack Router   │
└─────────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────────┐
│         領域層 (Domain Layer)               │
│  Soul Entity / CRDT / 5T Protocol          │
└─────────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────────┐
│         基礎層 (Infrastructure)             │
│  SQLite WASM / Temporal.io / Ollama        │
└─────────────────────────────────────────────┘
```

---

## 📦 核心模組

### 1. Soul Entity (`src/soul-entity.ts`)

TypeBox AOT 驗證的靈魂實體定義，包含：
- 完整型別系統 (SoulEntityV3)
- 狀態機轉換驗證
- 5T 協議合規檢查
- OmniTag 標籤系統

```typescript
import { SoulEntityValidator, SoulEntityV3 } from './soul-entity';

const validator = new SoulEntityEntityValidator();
const entity: SoulEntityV3 = { /* ... */ };

if (validator.validate(entity)) {
  console.log('✅ Soul Entity 驗證通過');
}
```

### 2. CRDT Engine (`src/crdt-engine.ts`)

衝突免費複製資料類型引擎：
- 向量時鐘因果關係追蹤
- G-Counter / OR-Set / LWW-Register
- 場值級合併 (Field-Level Merge)
- 操作轉換 (OT) 輔助函式

```typescript
import { CRDTEngine, VectorClock } from './crdt-engine';

const engine = new CRDTEngine();
const clock1 = new VectorClock({ node1: 1 });
const clock2 = new VectorClock({ node2: 1 });

const merged = engine.mergeVectors(clock1, clock2);
// 結果：{ node1: 1, node2: 1 }
```

### 3. SQLite Storage (`src/sqlite-storage.ts`)

SQLite WASM 離線儲存層：
- TypeBox Schema → SQLite Table 自動轉換
- CRUD 操作封裝
- 事務處理 (ACID)
- 同步管理器 (CRDT + 增量複製)

```typescript
import { SQLiteWASMStorage } from './sqlite-storage';

const storage = new SQLiteWASMStorage();
await storage.init();

// 插入 Soul Entity
await storage.insert('soul_entities', { id: 'SE-001', /* ... */ });

// 查詢
const entities = await storage.query('soul_entities', { where: { status: 'active' } });
```

### 4. Temporal Workflows (`src/temporal/`)

分散式同步工作流：
- `soul-sync-workflow.ts` - 主同步工作流
- `activities.ts` - 同步活動定義
- `worker.ts` - Worker 設定

---

## 🧪 測試

```bash
🔮 JunAiKey Soul Archive 測試套件

📦 Soul Entity 基礎測試      5/5 ✅
🔄 狀態轉換測試              2/2 ✅
⏰ 向量時鐘測試              2/2 ✅
🛡️  5T 協議測試              5/5 ✅
🏷️  OmniTag 標籤測試         2/2 ✅

───────────────────────────────────────
結果：16 通過，0 失敗
✅ 所有測試通過！
```

---

## 📋 使用範例

### Next.js 整合

參見 [`examples/nextjs-integration/`](examples/nextjs-integration/README.md)

```typescript
// app/api/soul/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { SoulEntityValidator } from '@junaikey/soul-archive';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const validator = new SoulEntityValidator();
  
  if (!validator.validate(body)) {
    return NextResponse.json({ error: 'Invalid Soul Entity' }, { status: 400 });
  }
  
  // 處理有效的 Soul Entity
  return NextResponse.json({ success: true });
}
```

### Temporal.io 工作流

參見 [`examples/temporal-workflows/`](examples/temporal-workflows/README.md)

```typescript
// workflows/soul-sync.ts
import { Workflow } from '@temporalio/workflow';

export const soulSyncWorkflow: Workflow = {
  async execute(entityId: string): Promise<void> {
    // 同步邏輯
  }
};
```

---

## 🔧 設定

### BiomeJS (`biome.json`)

完整 98 個規則配置：
- 88 個 error 規則
- 9 個 warn 規則
- 1 個 off 規則

```bash
pnpm lint      # 檢查
pnpm lint:fix  # 檢查並自動修復
```

### GitHub Actions (`.github/workflows/ci.yml`)

4 個 CI/CD 工作：
1. **Lint** - BiomeJS 程式碼檢查
2. **Type Check** - TypeScript 型別驗證
3. **Test** - 執行測試套件
4. **Build & Publish** - 編譯並發佈到 npm

---

## 📦 npm 發佈

### 設定 NPM Token

```bash
export NPM_TOKEN='your_npm_token'
```

### 發佈新版本

```bash
# Patch (3.0.0 → 3.0.1)
npm run release

# Minor (3.0.0 → 3.1.0)
npm run release:minor

# Major (3.0.0 → 4.0.0)
npm run release:major
```

### 發佈流程

1. 執行 `prepublishOnly` hook (build + test)
2. 更新版本號
3. 發佈到 npm
4. 建立 Git tag

---

## 📚 文件

| 文件 | 說明 |
|------|------|
| [README.md](README.md) | 專案說明 (本檔案) |
| [INTEGRATION.md](docs/INTEGRATION.md) | 整合指南 |
| [DASHBOARD-INTEGRATION.md](docs/DASHBOARD-INTEGRATION.md) | Dashboard 整合 |
| [CHANGELOG.md](CHANGELOG.md) | 版本記錄 |
| [FINAL-DELIVERY-SUMMARY.md](FINAL-DELIVERY-SUMMARY.md) | 最終交付摘要 |
| [PROJECT-DASHBOARD.html](docs/PROJECT-DASHBOARD.html) | 專案儀表板 |

---

## 🎯 核心功能清單

- ✅ Soul Entity 型別定義與驗證 (TypeBox AOT)
- ✅ CRDT 衝突解決 (向量時鐘 + 場值級合併)
- ✅ SQLite WASM 離線儲存 (CRUD + 事務處理)
- ✅ 5T 協議合規驗證
- ✅ OmniTag 標籤系統
- ✅ Soft Delete 支援
- ✅ BiomeJS 完整規則集 (98 個規則)
- ✅ GitHub Actions CI/CD (4 工作)
- ✅ Next.js 整合範例
- ✅ Temporal.io 分散式工作流
- ✅ npm 套件發佈流程
- ✅ Dashboard 整合指南

---

## 📊 專案統計

| 類別 | 數量 | 行數 |
|------|------|------|
| TypeScript 模組 | 6 個 | 1,441 行 |
| 測試腳本 | 1 個 | 122 行 |
| Markdown 文件 | 6 份 | 762 行 |
| 範例專案 | 2 組 | 555 行 |
| 基礎設施 | 8 檔 | 530 行 |
| **Grand Total** | **31 檔案** | **~3,400 行** |

---

## 🤝 貢獻指南

### 開發環境設定

```bash
# 克隆倉庫
git clone https://github.com/dingjun1028/JunAiKey-Dashboard.git
cd packages/soul-archive

# 安裝依賴
pnpm install

# 啟動開發模式
pnpm build:watch
```

### 提交規範

遵循 Conventional Commits:
- `feat:` 新功能
- `fix:` Bug 修復
- `docs:` 文件更新
- `style:` 格式調整
- `refactor:` 重構
- `test:` 測試新增
- `chore:` 維護任務

---

## 📞 聯絡資訊

- **作者**: DingJun Hong
- **Email**: dingjun1028@gmail.com
- **GitHub**: [@dingjun1028](https://github.com/dingjun1028)
- **專案**: [JunAiKey Dashboard](https://dingjun1028.github.io/JunAiKey-Dashboard/)

---

## 📄 授權

MIT License - 詳見 [LICENSE](LICENSE) 檔案

---

**JunAiKey Soul Archive v3.0.0**  
*CRDT-powered offline-first architecture with 5T protocol compliance*
