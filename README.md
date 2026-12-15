# 🔮 JunAiKey Soul Archive × 萬能卡牌 OmniCard

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![BiomeJS](https://img.shields.io/badge/BiomeJS-98%20rules-green)](https://biomejs.dev/)
[![npm version](https://img.shields.io/badge/version-3.0.3-blue)]()
[![Play Online](https://img.shields.io/badge/%E7%AB%8B%E5%8D%B3%E9%81%8A%E7%8E%A9-OmniCard%20Arena-teal)](https://dingjun1028.github.io/OmniCard/)

**Soul Archive 版本**：v3.0.3（`@junaikey/soul-archive`）
**萬能卡牌規則版本**：v2.2.0（2026-12-11 定版，競技場 v2.2.0，68 卡池＋收藏冊）
**最後更新**：2026-12-13
**建築師**：[DingJun Hong](mailto:dingjun1028@gmail.com)
**授權**：MIT License

---

## 🎮 立即遊玩（萬能卡牌競技場）

**線上遊玩**：https://dingjun1028.github.io/OmniCard/ （GitHub Pages 已上線；入口頁 `index.html` → 競技場 v2.2.0（68 卡池＋收藏冊））

**本地開啟**：直接用瀏覽器打開倉庫根目錄的 `index.html`，或 `arena/omnicard-arena-v2.2.0.html`——皆為零外部依賴單檔，離線可玩。進度保存在瀏覽器 localStorage（`omnicard-save-v1`），入口頁會顯示本機戰績並可複製分享文。

### 🗣️ 試玩回饋（M4 冷啟動，目標 30 份）

玩完一局後花一分鐘告訴我們：有沒有完成一局、卡在哪、平衡感覺如何。

- [留下試玩回饋](https://github.com/DingJun1028/OmniCard/issues/new?template=playtest-feedback.yml)
- [回報錯誤](https://github.com/DingJun1028/OmniCard/issues/new?template=bug-report.yml)
- 收集計畫與招募文案：[docs/PLAYTEST.md](docs/PLAYTEST.md)

---

## 📖 專案總覽

這個倉庫有兩條主線，共用同一套 JunAiKey 架構與 5T 協議：

| 主線 | 內容 | 狀態 |
|------|------|------|
| **JunAiKey Soul Archive** | JunAiKey AI 作業系統的核心知識庫模組：離線優先架構、CRDT 衝突解決、SQLite WASM 儲存、5T 協議合規驗證 | v3.0.3，已發佈至 npm（`@junaikey/soul-archive`） |
| **萬能卡牌 OmniCard** | 萬能卡牌 TCG 的牌面參數標準（Face v2）、牌套定義、遊戲規則與遊戲模式 | 規則 v2.2.0，已合併進 main（PR #25／#26），競技場 v2.2.0 可玩（68 卡＋收藏冊） |

兩者的關係：Soul Archive 是底層的知識與證據架構（實體、向量時鐘、證據庫、5T 驗證）；萬能卡牌是長在它上面的應用——卡牌以 `SoulEntity` 對映（`id`→`soulId`、`title`→卡名、`content`→效果文字、`status`→審核狀態），卡牌資料同樣走 5T 可溯源、不可篡改的設計。卡牌本身不依賴 Soul Archive 執行，`src/cards/` 可獨立使用。

---

## 🚀 快速開始

### 安裝依賴

```bash
pnpm install
```

### 執行測試

```bash
pnpm test
# 含三套測試：soul-entity、omni-card-face、card-sets
```

### 編譯 TypeScript

```bash
pnpm build
```

### 程式碼檢查

```bash
pnpm lint       # BiomeJS 檢查
pnpm lint:fix   # 自動修復
pnpm typecheck  # TypeScript 型別檢查
```

---

## 🃏 萬能卡牌總覽（Face v2，規則 v2.2.0）

### 牌面 22 參數

每張卡由一組固定參數定義，印在牌面上的稱 **FaceCard**，系統對映與出處稱 **CardDefinition**，對局中的即時狀態稱 **CardInstance**（不印在牌面）。核心欄位：`cardId`、`name`（20 字內）、`subtitle`（30 字內）、`type`、`rarity`、`element`、`color`（框色）、`faction`、`costCpu`（0–10）、`costDataThreads`（0–3）、`costAlt`（替代費用）、`attack`／`defense`（單位 0–7）、`loyalty`（JunAiKey 專屬 0–10）、`keywords`（最多 3 個，不重複）、`trigger`、`effectId`、`rulesText`（120 字內）、`flavorText`（200 字內）、`tags`（最多 4 個）、`status`、`version`。

### 13 種類型

| 類型 | 代碼 | 說明 |
|------|------|------|
| 資源 | `resource` | 產生運算點或數據線 |
| 單位 | `unit` | 進場戰鬥，有攻／防 |
| 法術 | `spell` | 一次性效果，無攻／防／忠誠度 |
| 神器 | `artifact` | 場上常駐物件（含裝備子類） |
| 附魔 | `enchantment` | 持續性增益或規則 |
| 萬能元鑰 | `junaikey` | JunAiKey 卡，有忠誠度、無攻／防（原稱鵬洛客／Planeswalker，已改名） |
| 地 | `land` | 場地資源 |
| 衍生物 | `token` | 由效果產生的臨時單位 |
| 事件卡 | `event` | 共用事件牌庫翻開的效果 |
| 問題狀況卡 | `problem-situation` | 萬能對局的待解問題 |
| 問題解決卡 | `problem-resolution` | 解開問題狀況的對策 |
| 陷阱 | `trap` | 蓋放的隱藏卡，對手行動時觸發（`attack`／`deploy`） |
| 環境 | `environment` | 持續影響全場的場域卡，場上同時只能有一張（`passive`） |

跨欄位規則：`junaikey` 必須有忠誠度、不可有攻／防；`unit` 必須有攻／防；`spell`、`trap`、`environment` 不可有攻／防／忠誠度。

### 7 稀有度

`common` 普通（C）、`uncommon` 非普通、`rare` 稀有（R）、`epic` 史詩（SR）、`legendary` 傳說、`mythic` 神話（SSR／UR）、`cosmic` 宇宙（SEC）。稀有度只影響燙金與邊框工藝，不影響框色（框色跟元素走）。

### 12 元素

火、水、土、風、雷、光、暗、金、木、時、空、靈。框色另有 8 種（無色、白、藍、黑、紅、綠、金、稜鏡），僅為介面呈現，不參與玩法。

### 8 關鍵字

速攻（`dash`）、先攻（`first-strike`）、滯空（`slipstream`）、貫穿（`piercing`）、帷幕（`shroud`）、嘲諷（`taunt`）、飛行（`flying`）、敏捷（`agile`：主動攻擊對手單位時不受反擊傷害）。

### 平衡公式

強度值 = 攻擊 + 防禦 + 關鍵字權重（速攻 1.0、先攻 0.8、帷幕 1.2、貫穿 0.7、滯空 0.5、嘲諷 0.6、飛行／敏捷 0.5）；估算費用 = ceil(強度值 / 2)。公式適用於單位卡，JunAiKey 忠誠度異能不套用，由設計定價。

### 印刷規格

63 × 88 mm，圓角 2.5 mm，350 gsm 黑芯紙；數位版 300 dpi 為 744 × 1039 px。

---

## 📇 牌套一覽

卡冊共 **53 條**：牌套檔案內定義 51 張，另加 2 張參照卡（DC01-001 迅捷神使·荷米斯為規格書範例一，OMNI-CORE-01 萬能元鑰核心為母牌樣本）。

| 牌套 | 張數 | 檔案 | 說明 |
|------|------|------|------|
| DC01「維度信使」 | 16（含 DC01-001 參照） | `src/cards/sets/dc01.ts` | 奧林帕斯眾神與信使：雅典娜、阿波羅、阿瑞斯、黑帝斯、波賽頓、赫斯提亞、覺醒荷米斯等，另含陷阱 DC01-041 零度封閉網與環境 DC01-051 新亞歷山大特區 |
| JunAiKey 舊牌套 | 31 | `src/cards/sets/junaikey-legacy.ts` | 測試卡 OMNICARD-001、10 張共用事件卡（含 8 張 v2.1.0 新增）、10 張問題狀況卡、10 張問題解決卡（含 2026-12-11 核准補齊的 8 對配對卡） |
| Herald 信使牌套 | 5 | `src/cards/sets/herald.ts` | 晨曦信使、緋紅之劍、晨光神射、智慧之盾、雙面信使 |
| 母牌 | 1（參照） | 規格書範例二 | 萬能元鑰核心 OMNI-CORE-01：JunAiKey、傳說、靈元素、費用 4、忠誠度 3，效果「[+1] 檢索一張奧義卡；[-X] 奉獻換取神器；[-10] 萬能終結。」 |

按類型統計（53 條）：單位 16、事件卡 10、神器 2、法術 2、問題狀況卡 10、問題解決卡 10、陷阱 1、環境 1、JunAiKey 1；資源／附魔／地／衍生物目前 0 張。按稀有度：神話 13、稀有 16、普通 6、非普通 14、史詩 3、傳說 1、宇宙 0。

---

## 🎮 遊戲模式簡介

### TCG 標準模式（20–30 分鐘）

自組 30 張牌組單挑。主堡生命 30、手牌上限 7、場上單位格 6 個、運算點每回合上限 +1（最高 10）並補滿、數據線每回合開始 +1（上限 3，未用完保留）。起手 5 張；先手首回合不抽牌，後手首回合正常抽 1 張（後手淨多 1 張）。先將對手主堡生命歸零者勝。

### 萬能對局模式 Omni Match（30–45 分鐘）

在 TCG 規則之上加入事件 → 問題狀況 → 問題解決的動態循環：共用事件牌庫每回合翻開事件（10 張），事件引發問題狀況卡，玩家以問題解決卡回應；另有雙人協作（對抗系統對手，生命 40）與多方混戰、結盟混戰變體；收藏進度與卡冊連動。

### 六式奧義

每副限 1 張，場上有己方 JunAiKey 卡、且己方生命 ≤15 或對手生命 ≤10 時可支付費用打出，打出後移出對局：一式·真見（5 費）、二式·善緣（6 費）、三式·美詠（6 費）、四式·信約（7 費）、五式·通達（7 費）、六式·終始歸一（8 費，忠誠度 −5、消滅對手全場單位、對手主堡失 5 點生命）。完整條件與效果見 `docs/GAME-MODES.md`。

---

## 🏗️ Soul Archive 技術架構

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

### 核心特性

| 特性 | 說明 |
|------|------|
| 🚀 **離線優先** | SQLite WASM 本地儲存，支援完全離線運作 |
| 🔄 **CRDT 衝突解決** | 向量時鐘 + 場值級合併，保留所有用戶意圖 |
| 🛡️ **5T 協議** | Traceable（可溯源）、Transparent（可透明）、Tangible（可感知）、Trustworthy（不可篡改）、Trackable（可追蹤）；4 可 1 不可 |
| ⚡ **TypeBox AOT** | 以 `@sinclair/typebox` 取代 Zod，驗證效能提升 10.7x |
| 🤖 **多代理協作** | Ollama 本地端 AI Agent 編排 |
| 🔐 **不可篡改證據** | Evidence Vault + Merkle Tree |

### 核心模組

- **Soul Entity**（`src/soul-entity.ts`）：TypeBox AOT 驗證的靈魂實體，含狀態機轉換驗證、5T 協議合規檢查、OmniTag 標籤系統（ESG／SDG／GRI／SASB／TCFD／ISO／AI／TECH／SOUL）。
- **CRDT Engine**（`src/crdt-engine.ts`）：向量時鐘因果關係追蹤、G-Counter／OR-Set／LWW-Register、場值級合併、操作轉換輔助函式。注意：數值欄位目前以最大值合併，卡牌費用／攻防／忠誠度應改以 `updatedAt` 做 LWW（待修）。
- **SQLite Storage**（`src/sqlite-storage.ts`）：TypeBox Schema → SQLite Table 自動轉換、CRUD、事務處理（ACID）、同步管理器；`omni_cards` 資料表為卡牌後續待辦。
- **Temporal Workflows**（`src/temporal/`）：分散式同步工作流（`soul-sync-workflow.ts`、activities、worker）。

---

## 📚 文件索引

### 萬能卡牌

| 文件 | 說明 |
|------|------|
| [docs/CARD-FACE-SPEC-v2.md](docs/CARD-FACE-SPEC-v2.md) | 牌面參數規格書 v2：22 欄位、列舉對照表、SoulEntity 對映、版面配置、母牌樣本 |
| [docs/CARD-LAYOUT-ADDENDUM.md](docs/CARD-LAYOUT-ADDENDUM.md) | 卡面排版規格補遺：手牌扇形動線、安全構圖區、印刷出血／安全邊、字級與行距、空數值隱藏、破框條件（傳說以上，2026-12-15 定版） |
| [docs/CARD-AUTHORING-RULES.md](docs/CARD-AUTHORING-RULES.md) | 萬能卡牌編寫規則：誰能寫卡、欄位上限、命名、效果寫法、平衡公式、審核流程、常見錯誤 |
| [docs/CARD-CODEX.md](docs/CARD-CODEX.md) | 萬能卡牌冊：53 條完整目錄與統計、定版變更紀錄 |
| [docs/GAME-RULES.md](docs/GAME-RULES.md) | 萬能卡牌遊戲規則：回合流程、運算點與數據線、戰鬥、關鍵字、封緘、陷阱、環境、忠誠度異能、勝負判定 |
| [docs/GAME-MODES.md](docs/GAME-MODES.md) | 遊戲模式：TCG 標準模式、萬能對局模式、六式奧義、共用事件牌庫、協作對手牌表 |
| [docs/ASSETS.md](docs/ASSETS.md) | 資產索引：卡圖、風格原稿、規則全書 Word 檔的收錄狀態 |
| `docs/omnicard-rulebook.docx` | 萬能卡牌規則全書：四份規則文件合併版 v2.2.0（已入庫） |
| [arena/omnicard-arena-v1.2.html](arena/omnicard-arena-v1.2.html) | 萬能卡牌競技場 v1.2（單檔試玩）：規則 v2.2.0 對齊版 — 主堡 30、起手 5 張、抽空即敗、JunAiKey 不可被攻擊、六式奧義獨立牌庫、陷阱／環境進場；DC01-011～020 為試玩限定 |
| [arena/omnicard-arena-v1.3.html](arena/omnicard-arena-v1.3.html) | 萬能卡牌競技場 v1.3（歷史版，單檔試玩）：68 卡池基底（圖鑑 53＋試玩限定 15）、收藏冊、事件／問題／解決機制、六式奧義獨立牌庫 |
| [arena/omnicard-arena-v2.1.1.html](arena/omnicard-arena-v2.1.1.html) | 萬能卡牌競技場 v2.1.1（歷史版，21 卡）：行為校正 10 項 — 荷米斯封緘、貫穿溢出改用實際生命、疲勞即時判勝、元鑰保證入庫、AI 效果對等、新局競態防護 |
| [arena/omnicard-arena-v2.2.0.html](arena/omnicard-arena-v2.2.0.html) | **萬能卡牌競技場 v2.2.0（現行版）**：68 卡池＋收藏冊（圖鑑 53＋試玩限定 15），移植 v2.1.1 行為校正；`arena/index.html` 與此檔同步 |
| [docs/UX-A11Y-PWA-AUDIT.md](docs/UX-A11Y-PWA-AUDIT.md) | 體驗盤點：RWD／無障礙／效能／SEO·OG／PWA 與文件一致性核對紀錄 |
| [arena/CHANGELOG-v2.1.1.md](arena/CHANGELOG-v2.1.1.md) | 競技場 v2.1.1 行為校正紀錄：10 項修正、驗證結果（29 PASS、40 局模擬）、已知限制 |
| [docs/ANNOUNCEMENT-2026-12-11.md](docs/ANNOUNCEMENT-2026-12-11.md) | 代理公告（2026-12-11）：7 項對齊裁決摘要、競技場 v1.2 與規則全書 v2.2.0 的位置、尚未處理事項 |
| `docs/archive/ji-xu-rong-he-guan-tong-ban.docx` | 「繼續」融合貫通版：48 份 2025-08「繼續」文件的融合版，23 章、附索引與來源對照 |

### Soul Archive

| 文件 | 說明 |
|------|------|
| [README.md](README.md) | 專案說明（本檔案） |
| [docs/INTEGRATION.md](docs/INTEGRATION.md) | 整合指南 |
| [docs/DASHBOARD-INTEGRATION.md](docs/DASHBOARD-INTEGRATION.md) | Dashboard 整合 |
| [CHANGELOG.md](CHANGELOG.md) | 版本記錄 |
| [FINAL-DELIVERY-SUMMARY.md](FINAL-DELIVERY-SUMMARY.md) | 最終交付摘要 |
| [docs/PROJECT-DASHBOARD.html](docs/PROJECT-DASHBOARD.html) | 專案儀表板 |

### 其他收錄

| 文件 | 說明 |
|------|------|
| [docs/skills/junaikey/SKILL.md](docs/skills/junaikey/SKILL.md) | 萬能元鑰 JunAiKey Master Key 技能 v1.1.0（七鎖、開鑰 60 秒、改版閉環、學習迴路），原樣收錄 |
| [docs/notes/drive-cleanup-2026-12-11.md](docs/notes/drive-cleanup-2026-12-11.md) | 2026-12-11 Google Drive 清理候選清單（與卡牌無關，僅作備查） |

### 使用範例

Next.js 整合參見 [`examples/nextjs-integration/`](examples/nextjs-integration/README.md)；Temporal.io 工作流參見 [`examples/temporal-workflows/`](examples/temporal-workflows/README.md)。

---

## 🧪 開發與測試

| 測試檔 | 數量 | 內容 |
|--------|------|------|
| `tests/test-soul-entity.js` | 16 | Soul Entity 基礎、狀態轉換、向量時鐘、5T 協議、OmniTag |
| `tests/test-omni-card-face.js` | 30 | 牌面 schema、跨欄位驗證、13 種類型、陷阱／環境規則、平衡公式 |
| `tests/test-card-sets.js` | 59 | 三個牌套共 51 張定義卡逐張驗證、平衡公式驗算、參照卡一致性 |
| **合計** | **105** | 全部通過（本地驗證，2026-12-11） |

本地驗證方式：`pnpm lint`（Biome，0 錯誤）、`pnpm run typecheck`（`tsc --noEmit` 通過）、`pnpm test`（含牌套測試）、`pnpm run build`（tsup DTS 成功）。

---

## ⚠️ 已知事項

- **CI**：`ci.yml` 已於 2026-12-11 經網頁編輯器修正 pnpm 安裝順序（commit `b5c4e12`），TypeScript 與 Test 通過；Lint 因牌套檔案格式與 import 排序失敗，已於後續修復 commit 修正，待 CI 重跑確認全綠。
- **PR #25 已合併**（歷史紀錄）：`feat(cards): add OmniCard Face v2 with JunAiKey type` 已進 `main`，競技場現行版為 v2.2.0。
- **CRDT 數值合併待修**：`src/crdt-engine.ts` 數值欄位以最大值合併，卡牌費用／攻防／忠誠度應改以 `updatedAt` 做 LWW。
- **`omni_cards` 資料表待建**：`src/sqlite-storage.ts` 尚未建立卡牌資料表。
- **8 張新事件的配對問題／解決卡**：已於 2026-12-11 核准補齊 16 張，卡冊擴至 53 條。
- **收藏獎勵已定版並實作**：收藏冊／獎勵框／掉落結算已隨競技場 v2.2.0 上線（規格見 `docs/COLLECTION-REWARDS.md`）。
- **二進位資產**：卡圖 7 張、風格原稿 8 張、規則全書與「繼續」融合版 Word 檔已於 2026-12-11 經 GitHub 網頁上傳入庫（見 `docs/ASSETS.md`）。
- **DC01 圖鑑其餘編號**：011–020、023–030、033–040、042–050、052–060 等區間目前只有編號、無卡牌欄位，無法遷移；12 位陣營英雄（Prisma、Crysta、Pyra 等）亦無卡牌欄位，是否轉為 JunAiKey 卡待決定；DC01-041／051 已於 v2.1.0 遷移為陷阱／環境。

---

## 🔧 設定

### BiomeJS（`biome.json`）

完整 98 個規則配置（88 個 error、9 個 warn、1 個 off）：

```bash
pnpm lint       # 檢查
pnpm lint:fix   # 檢查並自動修復
```

### GitHub Actions（`.github/workflows/ci.yml`）

4 個 CI 工作：Lint（BiomeJS）、Type Check（TypeScript）、Test（測試套件）、Build & Publish（編譯並發佈到 npm，僅 main 推送時執行）。pnpm 安裝順序已於 2026-12-11 修正。

---

## 📦 npm 發佈

### 發佈新版本

```bash
# Patch (3.0.3 → 3.0.4)
npm run release

# Minor (3.0.3 → 3.1.0)
npm run release:minor

# Major (3.0.3 → 4.0.0)
npm run release:major
```

### 發佈流程

1. 執行 `prepublishOnly` hook（build + test）
2. 更新版本號
3. 發佈到 npm
4. 建立 Git tag

---

## 🤝 貢獻指南

### 提交規範

遵循 Conventional Commits：`feat:` 新功能、`fix:` Bug 修復、`docs:` 文件更新、`style:` 格式調整、`refactor:` 重構、`test:` 測試新增、`chore:` 維護任務。

### 開發環境設定

```bash
# 克隆倉庫
git clone https://github.com/DingJun1028/OmniCard.git
cd OmniCard
git checkout feat/omni-card-face-v2

# 安裝依賴
pnpm install

# 啟動開發模式
pnpm build:watch
```

---

## 📞 聯絡資訊

- **作者**：DingJun Hong
- **Email**：dingjun1028@gmail.com
- **GitHub**：[@dingjun1028](https://github.com/dingjun1028)
- **專案**：[JunAiKey Dashboard](https://dingjun1028.github.io/JunAiKey-Dashboard/)

---

## 📄 授權

MIT License - 詳見 [LICENSE](LICENSE) 檔案

---

**JunAiKey Soul Archive v3.0.3 × 萬能卡牌 OmniCard Face v2（規則 v2.2.0）**
*CRDT-powered offline-first architecture with 5T protocol compliance*
