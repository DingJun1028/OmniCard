# vibe 分支卡池移植計畫（VIBE-MIGRATION）

**日期**：2026-12-12
**分支**：`feat/vibe-card-migration`（自 `main` 31ea7e05 開出，未 merge）
**範圍**：OmniCard `vibe/dc21-*`–`vibe/dc25-*` 五季卡池，共 45 張，已全數移植為牌面 v2 trial 卡。

> ■ 盤點更正（2026-12-12 實查）：OmniCard 遠端分支並非只剩 main + dc21–dc25。
> 實有 18 條：`main`、`vibe/dc14-*`–`vibe/dc25-*`（12 季）、`vibe/choice-gate-a23e7d`、
> `vibe/hero-lore-d8d095`、`vibe/fix-publish-workflow-d8d095`、`vibe/release-script-d8d095`、
> `vibe/ui-card-detail-d8d095`。本 PR 不刪任何 vibe 分支。
> `DingJun1028/junaikey` 實查 25 條分支（main、copilot/*、dependabot、snyk-*、patch 等），
> **無任何 `vibe/*` 分支**，無可移植卡池。

---

## 一、盤點結果（dc21–dc25）

每條 vibe 分支是舊版遊戲倉庫快照（根目錄 `game/` + `src/` choice-gate 引擎），
卡定義在 `game/src/dcNN-cards.ts`，格式為舊 `OmniCardDef`
（`cardId / name / cost / color? / rarity / category / choices[2]`，
choices 帶 effect DSL 如 `rune:2`、`damage:2`）。每季 9 張、結構完全同模板：

| 季 | 分支 | 主題 | 檔案 | 張數 | 新關鍵字（舊 engine 支援） |
| --- | --- | --- | --- | --- | --- |
| DC21 | `vibe/dc21-runecourt-d8d095` | 晶脈秘廷 · Runecourt（秘法·符文·催化） | `game/src/dc21-cards.ts` | 9 | rune 符文 / channel 引導 / catalyst 催化 |
| DC22 | `vibe/dc22-embercrucible-d8d095` | 焰心熔爐 · Ember Crucible（烈焰·餘燼·爆發） | `game/src/dc22-cards.ts` | 9 | ember 餘燼 / warmth 暖意 / inferno 烈焰 |
| DC23 | `vibe/dc23-forgeheart-d8d095` | 鋼心鍛廳 · Forgeheart（鋼鐵·回火·鍛打） | `game/src/dc23-cards.ts` | 9 | ingot 鋼錠 / temper 回火 / forge 鍛打 |
| DC24 | `vibe/dc24-crystalspire-d8d095` | 晶冠穹殿 · Crystal Spire（晶體·稜鏡·折射） | `game/src/dc24-cards.ts` | 9 | crystal 晶體 / prism 稜鏡 / refract 折射 |
| DC25 | `vibe/dc25-thornweald-d8d095` | 棘冠荒林 · Thornweald（荊棘·樹汁·蔓生） | `game/src/dc25-cards.ts` | 9 | briar 荊棘 / sap 樹汁 / overgrow 蔓生 |

每季組成相同：單位 2（1 費、3 費）、法術 4（2/2/3/4 費）、事件 1（0 費、無色）、
問題狀況 1（1 費、無色）、問題解決 1（4 費、黑、聖典）。
五季皆為同一數值模板換皮，平衡審核時應一併檢討是否保留五套近乎相同的卡池。

各分支另含共用舊卡檔（`dc04/dc06–dc13-cards.ts`、`basic/design/hero-god/junai/omnicanon-cards.ts`）
與 `game/src/engine.ts`（約 83KB，含上述關鍵字支援）；本次只移植各季專屬 `dcNN-cards.ts`。

## 二、本 PR 移植內容

新增 `src/cards/sets/dc21.ts`–`dc25.ts`（各 9 張、共 45 張），
以 `createOmniCardFace` 建立，`status: 'draft'`、tags `['trial', 'vibe-legacy', 'DCNN']`，
**不計入** CARD-CODEX 正式 53 條統計，待審核轉正。CARD-CODEX 新增第九節 trial 清單。

## 三、格式對照與裁決

| 舊格式（OmniCardDef） | 牌面 v2（OmniCardFace） | 裁決 |
| --- | --- | --- |
| `cardId`（DC21-001） | `cardId` | 原樣保留（符合 `^[A-Z0-9]+-[A-Z0-9-]+$`） |
| — | `chapterId` | DC21→`CH21` … DC25→`CH25` |
| `name` | `name`，季名入 `subtitle` | 原樣 |
| `category` 單位/法術/事件/問題狀況/問題解決 | `type` unit/spell/event/problem-situation/problem-resolution | 鵬洛客一律 `junaikey`（本批無此類） |
| `rarity` 普通/稀有/貴重/聖典 | `rarity` common/rare/epic/mythic | 聖骸→legendary（本批無） |
| `color` 綠/藍/紫/黃/赤/碧/黑/無 | `color` green/blue/prismatic/golden/red/green/black/colorless | 紫、碧無對應框色，取 prismatic / green |
| — | `element` | 按季主題：DC21 spirit 靈、DC22 fire 火、DC23 gold 金、DC24 earth 土、DC25 wood 木 |
| — | `faction` | 季名（晶脈秘廷／焰心熔爐／鋼心鍛廳／晶冠穹殿／棘冠荒林） |
| `cost` | `costCpu`，`costDataThreads: 0` | 原樣 |
| —（舊格式無攻防） | 單位 `atk/hp` 補值 | 1 費單位 1/2、3 費單位 2/3，待平衡審核 |
| `choices[2].label` | `rulesText`「選擇一：…；選擇二：…。」 | 全數 ≤120 字 |
| `choices[].effect` DSL | 保留於卡片上方註解 + 本文件附表 | v2 無 DSL 欄位；`effectId: EFFECT_DCNN_NNN` |
| 新關鍵字 rune/ember/… | `keywords: []` | v2 關鍵字枚舉（8 種）無此類，待引擎/枚舉擴充 |
| — | `trigger` | 單位 `deploy`，其餘不填 |
| — | `status/version` | `draft` / `2.0.0` |

用字：奉獻不用「犧牲」（本批原文無此字）；類型一律 `junaikey`，不用鵬洛客／Planeswalker。

## 四、驗證方式

- 靜態驗證腳本複刻 `omni-card-face.ts` schema 與跨欄位規則
  （枚舉、長度、費用範圍、單位必填 atk/hp、法術禁 atk/hp/loyalty、關鍵字不重複等）：
  45 張全數通過、cardId 無重複。
- 本機未執行 repo 測試（執行環境限制）；merge 前請以 CI 的
  lint / typecheck / test 為準，`createOmniCardFace` 建卡時亦會即時驗證、失敗即丟錯。

## 五、剩餘移植清單（未在本 PR）

| 項目 | 位置 | 說明 |
| --- | --- | --- |
| DC14–DC20 七季 | `vibe/dc14-meteorvale-*` … `vibe/dc20-umbraldeep-*` | 同模板（每季 `game/src/dcNN-cards.ts` 9 張），可照本 PR 方式批次移植 |
| 共用舊卡 | 各 vibe 分支 `game/src/{dc04,dc06-dc13,basic,design,hero-god,junai,omnicanon}-cards.ts` | 需先與 main 既有 53 條比對去重 |
| choice-gate 引擎 | `vibe/choice-gate-a23e7d` | choices 二段選擇機制，v2 牌面無對應欄位，需先裁決機制去留 |
| hero lore | `vibe/hero-lore-d8d095` 的 `game/src/hero-lore.ts` | 英雄 lore 資料，非卡定義 |
| 關鍵字引擎 | 各 vibe 分支 `game/src/engine.ts` | rune/channel/catalyst 等 15 個季別關鍵字，arena 尚不支援 |
| junaikey 倉庫 | — | 無 vibe 分支，無待移植項 |

轉正條件（每季）：平衡審核（尤其五季同模板與單位補值）、關鍵字支援或改寫效果、
arena 卡池納入與否裁決、CARD-CODEX 統計更新、status draft→approved。

## 附表：45 張原始 effect DSL

| 編號 | 名稱 | 類別 | 稀有度 | 費用 | 框色 | effect（選擇一 / 選擇二） |
| --- | --- | --- | --- | --- | --- | --- |
| DC21-001 | 符刃刻光 | 單位 | 普通 | 1 | 綠 | `rune:2` / `damage:2` |
| DC21-002 | 引導靈泉 | 法術 | 普通 | 2 | 藍 | `channel:3` / `heal:2` |
| DC21-003 | 秘幕垂天 | 法術 | 普通 | 2 | 紫 | `rune:3` / `draw:1` |
| DC21-004 | 符痕灼脈 | 單位 | 稀有 | 3 | 黃 | `rune:4` / `damage:2` |
| DC21-005 | 晨露導流 | 法術 | 稀有 | 3 | 赤 | `damage:2,channel:2` / `draw:2` |
| DC21-006 | 廷頂催化 | 法術 | 貴重 | 4 | 碧 | `rune:4` / `catalyst:1` |
| DC21-007 | 靜廷夜鈴 | 事件 | 普通 | 0 | 無 | `entropy:3,imbalance:0.2` / `remedy:0.2` |
| DC21-008 | 寂靜秘霧 | 問題狀況 | 普通 | 1 | 無 | `imbalance:0.3` / `remedy:0.3` |
| DC21-009 | 符誓之爆 | 問題解決 | 聖典 | 4 | 黑 | `rune:6` / `catalyst:1,damage:3` |
| DC22-001 | 焰牙餘燼 | 單位 | 普通 | 1 | 綠 | `ember:2` / `damage:2` |
| DC22-002 | 暖泉湧動 | 法術 | 普通 | 2 | 藍 | `warmth:3` / `heal:2` |
| DC22-003 | 火幕燎天 | 法術 | 普通 | 2 | 紫 | `ember:3` / `draw:1` |
| DC22-004 | 焰痕灼膚 | 單位 | 稀有 | 3 | 黃 | `ember:4` / `damage:2` |
| DC22-005 | 晨露暖爐 | 法術 | 稀有 | 3 | 赤 | `damage:2,warmth:2` / `draw:2` |
| DC22-006 | 爐頂烈焰 | 法術 | 貴重 | 4 | 碧 | `ember:4` / `inferno:1` |
| DC22-007 | 爐夜靜鳴 | 事件 | 普通 | 0 | 無 | `entropy:3,imbalance:0.2` / `remedy:0.2` |
| DC22-008 | 寂靜爐火 | 問題狀況 | 普通 | 1 | 無 | `imbalance:0.3` / `remedy:0.3` |
| DC22-009 | 焰誓之爆 | 問題解決 | 聖典 | 4 | 黑 | `ember:6` / `inferno:1,damage:3` |
| DC23-001 | 鋼刃凝錠 | 單位 | 普通 | 1 | 綠 | `ingot:2` / `damage:2` |
| DC23-002 | 回火暖泉 | 法術 | 普通 | 2 | 藍 | `temper:3` / `heal:2` |
| DC23-003 | 爐幕垂天 | 法術 | 普通 | 2 | 紫 | `ingot:3` / `draw:1` |
| DC23-004 | 鋼痕灼骨 | 單位 | 稀有 | 3 | 黃 | `ingot:4` / `damage:2` |
| DC23-005 | 晨露淬火 | 法術 | 稀有 | 3 | 赤 | `damage:2,temper:2` / `draw:2` |
| DC23-006 | 廳頂鍛打 | 法術 | 貴重 | 4 | 碧 | `ingot:4` / `forge:1` |
| DC23-007 | 鍛廳夜鳴 | 事件 | 普通 | 0 | 無 | `entropy:3,imbalance:0.2` / `remedy:0.2` |
| DC23-008 | 寂靜鋼霧 | 問題狀況 | 普通 | 1 | 無 | `imbalance:0.3` / `remedy:0.3` |
| DC23-009 | 鋼誓之鍛 | 問題解決 | 聖典 | 4 | 黑 | `ingot:6` / `forge:1,damage:3` |
| DC24-001 | 晶刃凝華 | 單位 | 普通 | 1 | 綠 | `crystal:2` / `damage:2` |
| DC24-002 | 稜光聖泉 | 法術 | 普通 | 2 | 藍 | `prism:3` / `heal:2` |
| DC24-003 | 晶幕垂天 | 法術 | 普通 | 2 | 紫 | `crystal:3` / `draw:1` |
| DC24-004 | 晶痕裂膚 | 單位 | 稀有 | 3 | 黃 | `crystal:4` / `damage:2` |
| DC24-005 | 晨露折光 | 法術 | 稀有 | 3 | 赤 | `damage:2,prism:2` / `draw:2` |
| DC24-006 | 冠頂折射 | 法術 | 貴重 | 4 | 碧 | `crystal:4` / `refract:1` |
| DC24-007 | 晶殿夜鈴 | 事件 | 普通 | 0 | 無 | `entropy:3,imbalance:0.2` / `remedy:0.2` |
| DC24-008 | 寂靜晶霧 | 問題狀況 | 普通 | 1 | 無 | `imbalance:0.3` / `remedy:0.3` |
| DC24-009 | 晶誓之裂 | 問題解決 | 聖典 | 4 | 黑 | `crystal:6` / `refract:1,damage:3` |
| DC25-001 | 棘刃凝刺 | 單位 | 普通 | 1 | 綠 | `briar:2` / `damage:2` |
| DC25-002 | 樹汁甘泉 | 法術 | 普通 | 2 | 藍 | `sap:3` / `heal:2` |
| DC25-003 | 綠幕垂天 | 法術 | 普通 | 2 | 紫 | `briar:3` / `draw:1` |
| DC25-004 | 棘痕裂膚 | 單位 | 稀有 | 3 | 黃 | `briar:4` / `damage:2` |
| DC25-005 | 晨露潤林 | 法術 | 稀有 | 3 | 赤 | `damage:2,sap:2` / `draw:2` |
| DC25-006 | 冠頂蔓生 | 法術 | 貴重 | 4 | 碧 | `briar:4` / `overgrow:1` |
| DC25-007 | 荒林夜鳴 | 事件 | 普通 | 0 | 無 | `entropy:3,imbalance:0.2` / `remedy:0.2` |
| DC25-008 | 寂靜棘霧 | 問題狀況 | 普通 | 1 | 無 | `imbalance:0.3` / `remedy:0.3` |
| DC25-009 | 棘誓之纏 | 問題解決 | 聖典 | 4 | 黑 | `briar:6` / `overgrow:1,damage:3` |