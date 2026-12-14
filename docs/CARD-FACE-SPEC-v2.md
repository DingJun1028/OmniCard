# 萬能卡牌牌面參數 v2 規格書

**版本**：v2.0.0
**日期**：2026-12-11
**分支**：`feat/omni-card-face-v2`
**對應程式**：`src/cards/omni-card-face.ts`、`src/cards/omni-card.ts`、`tests/test-omni-card-face.js`

註：此類型原名 Planeswalker，2026-12-11 起統一改名為 JunAiKey。

## 設計原則

- 一卡一概念，3 秒要能讀懂：費用、攻防、效果不能同時塞滿。
- 參數分層，遊戲看牌面層，系統看資料層，對局看狀態層。
- 所有數值都要能進程式：每個效果都要有一個 `effectId`，不只寫中文。
- 牌面、定義、對局狀態分開：`FaceCard` 是印得出來的約 22 個參數；`CardDefinition` 是牌面加上系統映射與來源；`CardInstance` 是對局中的位置、狀態、血量變化，不印在牌面上。

## 牌面分區，63 x 88 mm

- 上緣 12%：名稱、費用、元素色
- 中間 48%：插畫、陣營標記
- 中下 28%：類型行、規則文字、風味文字
- 下緣 12%：攻防 / 忠誠度、編號、稀有度

實體印刷：63 x 88 mm、圓角 2.5 mm、350 gsm 黑芯紙。數位版 300 dpi 為 744 x 1039 px；v2.0 競技場原型的手牌示意尺寸為 120 x 160 px。

稀有度只改燙金和邊框：SR 局部全息彩虹膜加燙金邊，SSR 雙重冷燙加微雕浮雕，UR 無邊框滿版加晶鑽雷射閃膜。框色跟元素走，不要因為稀有度改主色，否則認卡會亂。

## 統一枚舉

### 類型 `type`，13 種

`resource` 資源、`unit` 單位、`spell` 法術、`artifact` 神器、`enchantment` 結界、`junaikey`、`land` 地牌、`token` 代幣、`event` 事件卡、`problem-situation` 問題狀況卡、`problem-resolution` 問題解決卡、`trap` 陷阱、`environment` 環境。

合併規則：瞬間、巫術合併進法術，用 timing 區分；裝備合併進神器，用 subtype 區分。

新增類型（2026-12-11，解決 DC01-041、DC01-051 遷移）：

- `trap` 陷阱：蓋放的隱藏卡，對手看不到內容；由對手行動觸發，觸發後揭示並結算效果。觸發時機用 `trigger` 表示，預設 `attack`（被攻擊時觸發）或 `deploy`（對手打出特定卡時觸發）；陷阱卡無攻 / 防 / 忠誠度。
- `environment` 環境：持續影響全場的地形／場域卡，進場後常駐生效，不隨回合重置；同一時間場上只能存在一張環境卡，新環境進場時取代舊環境。觸發時機固定為 `passive`；環境卡無攻 / 防 / 忠誠度。

陷阱與環境的分野：陷阱是一次性、隱藏、反應式的；環境是持續性、公開、常駐式的。兩者皆不進戰鬥（不攻擊、不被指定為攻擊目標），效果一律寫進 `rulesText`，並以 `effectId` 對應程式。

### 稀有度 `rarity`，7 級

`common` 普通、`uncommon` 非普通、`rare` 稀有、`epic` 史詩、`legendary` 傳說、`mythic` 神話、`cosmic` 宇宙。

### 元素 `element`，12 種

`fire` 火、`water` 水、`earth` 土、`wind` 風、`thunder` 雷、`light` 光、`dark` 暗、`gold` 金、`wood` 木、`time` 時、`space` 空、`spirit` 靈。

### 框色 `color`，8 色，僅管 UI

`colorless` 無色、`white` 白、`blue` 藍、`black` 黑、`red` 紅、`green` 綠、`golden` 金、`prismatic` 稜鏡。框色不影響玩法，不要把顏色當元素。

### 關鍵字 `keywords`，最多 3 個

`dash` 速攻、`first-strike` 先攻、`slipstream` 滯空、`piercing` 貫穿、`shroud` 帷幕、`taunt` 嘲諷、`flying` 飛行、`agile` 敏捷。

## 對照表：三個來源如何統一

三個來源原本各說各話，v2 的取捨如下。

| 參數 | 上傳檔案 | junaikey `src/tcg/types/card.ts` | v2 定版 |
| --- | --- | --- | --- |
| 類型 | 9 種 | 11 種 | 13 種，牌面顯示 9 種核心加地牌、代幣、陷阱、環境 |
| 稀有度 | 5 級 | 7 級 | 7 級 |
| 元素 / 顏色 | 10 色 | 8 色框色 | 元素 12 種，框色 8 色分開 |
| 費用 | CPU 加 Data Threads | `cost` 加 `manaCost` | `costCpu` 0-10，`costDataThreads` 0-3，預設 0 |
| 數值 | 攻 / 防為主 | 13 個數值欄位 | 牌面只印攻、防、忠誠度，其餘放擴充屬性 |
| 識別 | `DC01-001` | `id` 字串 | `cardId` 顯示編號加 `soulId` UUID 主鍵 |

顯示稀有度代號對照：C 是 `common`，R 是 `rare`，SR 是 `epic`，SSR 是 `mythic`，UR 是 `mythic` 異畫，SEC 是 `cosmic`。

元素對照：上傳檔案的無對到空，靈魂對到靈；其餘金、木、水、火、土、光、暗、時、風直接對應。

## 牌面欄位一覽

| 欄位 | 型別 / 範圍 | 必填 | 說明 |
| --- | --- | --- | --- |
| `soulId` | UUID | 是 | SQLite 主鍵，對應 `SoulEntity.id` |
| `cardId` | `^[A-Z0-9]+-[A-Z0-9-]+$` | 是 | 例如 `DC01-001`、`OMNI-CORE-01` |
| `chapterId` | `CH01`-`CH99` | 是 | 系列章節，對應 `SoulEntity.chapterId` |
| `name` | 1-20 字 | 是 | 牌面限 20 字，`SoulEntity.title` 上限 500 字要截斷 |
| `subtitle` | 最多 30 字 | 否 | 副標 |
| `type` | 13 種枚舉 | 是 | 見上 |
| `rarity` | 7 級枚舉 | 是 | 見上 |
| `element` | 12 種枚舉 | 是 | 見上 |
| `color` | 8 色枚舉 | 是 | 僅 UI |
| `faction` | 1-50 字 | 是 | 陣營 |
| `costCpu` | 整數 0-10 | 是 | 主費用 |
| `costDataThreads` | 整數 0-3，預設 0 | 是 | 第二資源 |
| `costAlt` | 最多 50 字 | 否 | 奉獻、橫置、忠誠度等替代費用 |
| `atk` | 整數 0-7 | 單位必填 | 攻擊力 |
| `hp` | 整數 0-7 | 單位必填 | 防禦 / 生命 |
| `loyalty` | 整數 0-10 | JunAiKey 必填 | 忠誠度，僅 JunAiKey 卡 |
| `keywords` | 陣列，最多 3 個 | 是 | 不可重複 |
| `trigger` | `none` / `deploy` / `attack` / `death` / `turn-start` / `passive` | 否 | 觸發時機 |
| `effectId` | `^EFFECT_[A-Z0-9_]+$` | 否 | 程式對應的效果編號 |
| `rulesText` | 最多 120 字 | 是 | 規則文字 |
| `flavorText` | 最多 200 字 | 否 | 風味文字，牌面限 1 行 |
| `tags` | 陣列，最多 4 個 | 是 | 標籤 |
| `status` | `draft` / `review` / `approved` / `published` / `archived` | 是 | 生命週期，與 `SoulStatus` 共用 |
| `version` | 語意化版本 | 是 | 例如 `1.4.0` |

## 跨欄位驗證規則

- JunAiKey 卡必須有 `loyalty`，且不能有 `atk` / `hp`。
- 單位卡必須有 `atk` 與 `hp`。
- 法術卡不能有 `atk` / `hp` / `loyalty`。
- 陷阱卡、環境卡不能有 `atk` / `hp` / `loyalty`，與法術卡相同。
- 陷阱卡的 `trigger` 須為 `attack` 或 `deploy`（被攻擊時或對手出牌時觸發）；環境卡的 `trigger` 須為 `passive`（常駐生效）。
- 關鍵字不可重複，最多 3 個。
- `costCpu` 0-10，`costDataThreads` 0-3，`rulesText` 最多 120 字。

驗證入口是 `validateOmniCardFace()`，先跑 TypeBox，再跑以上跨欄位規則，回傳 `{ valid, errors }`；`createOmniCardFace()` 建立時立即驗證，失敗就丟錯。

## SoulEntity 對應

`mapSoulEntityToCardFace()` 的對應關係：

- `SoulEntity.id` 是 `soulId`
- `SoulEntity.chapterId` 是 `chapterId`
- `SoulEntity.title` 是 `name`，截斷為 20 字
- `SoulEntity.subtitle` 是 `subtitle`，截斷為 30 字
- `SoulEntity.content` 是 `rulesText`，截斷為 120 字
- `SoulEntity.summary` 是 `flavorText`，截斷為 200 字
- `SoulEntity.status` 是 `status`，`draft` 是設計中、`published` 是可印、`archived` 是退環境
- `SoulEntity.metadata.version` 是 `version`

`SoulEntity` 沒有 `cardId`、`type`、`rarity`、`element`、`cost` 等牌面欄位，必須由呼叫端用 `overrides` 補上。`SoulEntity.metadata.tags` 的 `OmniTag` 目前只有 ESG、SDG、GRI、SASB、TCFD、ISO、AI、TECH、SOUL，要加一個 `GAME` domain，category 放關鍵字，level 1-5 放強度。

## 平衡公式

強度值等於 `atk` 加 `hp` 加關鍵字權重總和。權重：`dash` 1.0、`first-strike` 0.8、`shroud` 1.2、`piercing` 0.7、`slipstream` 0.5、`taunt` 0.6、`flying` 0.5、`agile` 0.5。

估算費用等於 `ceil(強度值 / 2)`，由 `estimateCost()` 計算。效果越強，攻防就要越低。

## CRDT 注意事項

`crdt-engine.ts` 現在數字取較大、字串用 LWW，套在卡牌上會讓攻防費用只升不降。費用、攻、防、忠誠度要改成 LWW，以 `updatedAt` 為準；`tags` 用現在的 OR-Set 合併是對的。這一步尚未實作，列為後續修改，不在本分支的範圍內。

## SQLite 注意事項

`sqlite-storage.ts` 現在只有 `soul_entities`、`evidence_vault`、`sync_log` 三張表，`soul_entities` 的 metadata、vectorClock、fieldHistory 都是 JSON 字串。要新加 `omni_cards` 表，欄位照牌面欄位一覽，abilities、tags 用 JSON，索引放在 `cardId`、`type`、`element`、`rarity`、`costCpu`。這一步尚未實作，列為後續修改，不在本分支的範圍內。

## 範例一：迅捷神使·荷米斯

- `cardId`：`DC01-001`，`chapterId`：`CH01`
- 類型：`unit`，稀有度：`mythic`，元素：`wind` 風，框色：`blue`
- 費用：`costCpu` 3，攻 3、防 3
- 關鍵字：`dash`、`first-strike`
- 觸發：`deploy`，`effectId`：`EFFECT_HERMES_EMBARGO_INTERCEPT`
- 規則文字：進場時，封緘對手一張高費卡 1 回合，該卡費用 +2。
- 風味文字：訊息比光更快。
- 強度值：3 + 3 + 1.0 + 0.8 = 7.8，估算費用 4，實際定價 3 費是節奏核心的刻意偏強。

## 母牌樣本：萬能元鑰核心（OMNI-CORE-01）

母牌是全參數示範卡：牌面 22 個欄位、系統映射、來源資訊全部填齊，之後所有新卡以此為範本對照。

### 牌面欄位（FaceCard，全部 22 個欄位）

- `soulId`：`72616924-e26c-4a40-aeef-85c55f590d0e`
- `cardId`：`OMNI-CORE-01`，`chapterId`：`CH00`
- `name`：萬能元鑰核心，`subtitle`：母牌・第一建築師之鑰
- 類型：`junaikey`，稀有度：`legendary` 傳說，元素：`spirit` 靈，框色：`prismatic` 稜鏡
- 陣營：`JunAiKey 萬能代理`
- 費用：`costCpu` 4，`costDataThreads` 1，`costAlt`：棄一張手牌
- 忠誠度：3，沒有攻 / 防（JunAiKey 卡專屬規則）
- 關鍵字：`shroud` 帷幕
- 觸發：`passive`，`effectId`：`EFFECT_OMNI_CORE_MASTER_KEY`
- 規則文字：[+1] 檢索一張奧義卡；[-X] 奉獻換取神器；[-10] 萬能終結。
- 風味文字：以神聖代碼契約鑄造永恆架構，在熵增的混沌中開闢秩序之路。
- 標籤：核心、母牌、JunAiKey、萬能
- 狀態：`published`，版本：`1.4.0`

### 系統映射（CardDefinition，不印在牌面上）

- `meceDimension`：1，`plane`：`conceptual` 概念面，`ring`：`core` 核心層
- `core`：`cognition` 認知，`pillar`：`stable` 穩定，`secretArt`：（留空）
- 來源：`designer` dingjun，`commit`：`feat/omni-card-face-v2`，`designerNote`：母牌樣本・全參數示範

### 驗證說明

- JunAiKey 卡有 `loyalty` 且無 `atk` / `hp`，符合跨欄位規則。
- 關鍵字 1 個，未超過 3 個上限；`costCpu` 4 在 0–10 內，`costDataThreads` 1 在 0–3 內。
- 平衡公式的強度值是給單位卡算的（攻＋防＋關鍵字權重），JunAiKey 沒有攻防，費用按忠誠度異能定價，不套用該公式。

## 資料層

`src/cards/omni-card.ts` 的 `OmniCardDefinition` 是牌面加上系統映射與來源：

- 系統映射：`meceDimension` 1-12、`plane` 概念面 / 執行面 / 數據面、`ring` 核心層 / 內環 / 中環 / 外環 / 擴展層、`core` 感知 / 認知 / 記憶 / 表達 / 連結、`pillar` 簡單 / 快速 / 穩定 / 進化、`secretArt` 六式奧義之一或留空
- 來源：`designer` 設計師、`commit` 來源 commit、`designerNote` 設計師註記

## 測試

`tests/test-omni-card-face.js`，寫法與 `tests/test-soul-entity.js` 相同，純 Node 執行：

```bash
node tests/test-omni-card-face.js
```

共 30 個測試，涵蓋類型、荷米斯範例、JunAiKey 核心、跨欄位規則、範圍與長度、稀有度與元素對照，以及新增的陷阱與環境類型（枚舉、無攻防忠誠度驗證）。

## 卡面排版補遺

手牌扇形動線、安全構圖區、印刷出血／安全邊、字級與行距、空數值隱藏與破框條件，見 [docs/CARD-LAYOUT-ADDENDUM.md](CARD-LAYOUT-ADDENDUM.md)。
