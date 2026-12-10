# 🔮 Next.js 整合範例

## 📖 概述

本範例展示如何將 JunAiKey Soul Archive 整合到 Next.js 15 + React 19 應用程式。

## 🚀 快速開始

```bash
cd examples/nextjs-integration

# 安裝依賴
pnpm install

# 啟動開發伺服器
pnpm dev

# 開啟瀏覽器
open http://localhost:3000
```

## 📁 專案結構

```
examples/nextjs-integration/
├── src/
│   ├── app/
│   │   └── api/soul/
│   │       └── route.ts          # API Routes
│   ├── components/
│   │   └── SoulEntityList.tsx    # React Component
│   └── lib/
│       └── useSQLiteWASM.ts      # Custom Hook
├── package.json
├── tsconfig.json
└── next.config.js
```

## 🔧 功能特點

- ✅ **API Routes**: RESTful API for CRUD operations
- ✅ **SQLite WASM**: 本地端資料庫操作
- ✅ **React Components**: 可重用的 UI 元件
- ✅ **TypeScript**: 完整型別定義
- ✅ **App Router**: Next.js 15 最新架構

## 📚 使用方式

### 1. API Routes

```typescript
// GET /api/soul
const response = await fetch('/api/soul');
const { data } = await response.json();

// POST /api/soul
const response = await fetch('/api/soul', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chapterId: 'CH01',
    title: '第一章',
    content: '內容...',
    createdBy: 'dingjun'
  })
});
```

### 2. React Component

```tsx
import SoulEntityList from '@/components/SoulEntityList';

export default function Page() {
  return (
    <SoulEntityList 
      onEntityClick={(entity) => console.log(entity)}
    />
  );
}
```

### 3. Custom Hook

```tsx
import { useSQLiteWASM } from '@/lib/useSQLiteWASM';

export default function DatabaseComponent() {
  const { db, isConnected, query } = useSQLiteWASM();
  
  useEffect(() => {
    if (isConnected) {
      const results = await query<{id: string; title: string}>(
        'SELECT * FROM soul_entities WHERE status = ?',
        ['published']
      );
    }
  }, [isConnected]);
  
  return <div>{/* ... */}</div>;
}
```

## 🔗 相關資源

- [Next.js Documentation](https://nextjs.org/docs)
- [JunAiKey Soul Archive](../../README.md)
- [SQLite WASM](https://sql.js.org/)

---

**授權**: MIT License  
**維護**: JunAiKey Team
