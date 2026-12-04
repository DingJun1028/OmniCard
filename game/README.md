# OmniCard game logic (on @junaikey/choice-gate)

以 choice-gate 建立萬能卡牌（OmniCard）的遊戲邏輯層：

- **Gate ID**：`GATE::CARD_PLAY::<CARD>::<TURN>::<SEQ>` 表示卡牌選擇，`GATE::TIMELINE::OMEGA::<TURN>::<SEQ>` 表示回合階段（DRAW → MAIN → BATTLE → END）
- **Choice Tree**：每張卡的效果是一棵 `ChoiceGate` 樹（parent / child），以 `validateChoiceTree` 與 `detectChoiceCycle` 驗證
- **Stack**：`pushChoiceGate` / `peekChoiceGate` / `popChoiceGate` 追蹤目前決策路徑
- **Engine**：`OmniCardGame` 管理回合、階段、法力與出牌

```ts
import { OmniCardGame } from "./game/src/index.js";

const game = new OmniCardGame({ startingMana: 3 });
game.startTurn();                       // turn 1, DRAW
game.advancePhase();                    // MAIN
const played = game.playCard("OMNI-001", [1, 2]); // root choice 1 -> child choice 2
console.log(played);                    // ["GATE::CARD_PLAY::OMNI-001::1::001", "GATE::CARD_PLAY::OMNI-001::1::002"]
console.log(game.snapshot());
```

遊戲碼不會進入發布套件（`package.json` 的 `files` 只含 `dist`），只由 `typecheck:test` 與 vitest 覆蓋。

## 設計資料與 DC01 卡池

- `game/design/` 放世界觀與卡牌設計原始檔案（AIOS 融合矩陣 v5.0、OMNI-CANON 聖典、荷米斯角色解析 ×2），見 `game/design/README.md`
- `game/src/design-cards.ts` 把首波卡池 DC01（《維度信使：特急專遞》）寫成 `OmniCardDef`：DC01-001 迅捷神使·荷米斯（3費）、DC01-002 雅典娜（5費）、DC01-003 阿波羅（4費）、DC01-004 阿瑞斯（5費）、DC01-005 黑帝斯（6費）、DC01-005A 界域超越者·荷米斯覺醒（5費）
- engine 的 `playCard` 會先查 OMNI 卡表，再查 DC01 卡表，所以 `game.playCard("DC01-001", [1, 2])` 直接可用
- 測試：`game/tests/design-cards.test.ts`（choice tree 合法無 cycle）、`game/tests/design-cards-engine.test.ts`（實際出牌產生 `GATE::CARD_PLAY::DC01-001::...`）

## DC02 卡池：《Jun.AI.Key 萬能元鑰 — 通觀層面》（v4）

設計來源：Jun.AI.Key 技術實作藍圖（五層結構、四大宇宙公理、10 色元素法則、事件/問題狀況/問題解決卡、熵減煉金、5T 驗證）。

### 新系統機制

- **10 色場域**：`CARD_COLORS = [赤, 橙, 黃, 綠, 青, 碧, 藍, 靛, 紫, 黑]`，每回合輪轉（`fieldColor = CARD_COLORS[turn % 10]`）。打出與場域同色的卡，該卡所有效果數值 +1
- **稀有度**：普通/稀有/貴重/聖骸，`buildDeck` 依權重 4/3/2/1 抽牌，聖骸卡更稀有
- **新類別**：`事件`、`問題狀況`、`問題解決`（舊 six 類別仍可用）
- **新效果**：
  - `event_trigger:n` 事件觸發計數（累計於 snapshot）
  - `imbalance:x` 失衡度 0-1，每回合開始依程度扣血（`round(imbalance*2)`），達 1.0 系統崩潰判負
  - `remedy:x` 問題解決：降低失衡
  - `entropy:n` 熵值，累計達 -10 觸發「熵減淨化」勝利
  - `damage_self:n` 自傷
- **新勝負**：失衡滿 → 敗北；熵值達 -10 → 勝利（與原有敵方 HP / 封緘勝並存）

### DC02 卡牌（`game/src/junai-cards.ts`）

| ID | 名稱 | 色 | 稀有度 | 類別 | 效果 |
|---|---|---|---|---|---|
| JAK-EV-01 | 外部警報：SSH 連線逾時 | 黑 | 普通 | 事件 | event_trigger + imbalance 0.3，可升級 +embargo |
| JAK-EV-02 | 熵值監控異常 | 紫 | 普通 | 事件 | event_trigger + entropy +2 + imbalance 0.2 |
| JAK-PB-01 | 代理通訊中斷 | 藍 | 普通 | 問題狀況 | imbalance 0.3，可再 +0.3 + damage_self:2 |
| JAK-PB-02 | 驗證層鎖死 | 靛 | 稀有 | 問題狀況 | imbalance 0.5 + entropy +3 |
| JAK-SL-01 | 熵減煉金 | 綠 | 普通 | 問題解決 | remedy 0.5 + entropy -3 + draw:1；可永恆刻印 heal |
| JAK-SL-02 | 問題狀況回收 | 青 | 普通 | 問題解決 | remedy 0.3 + recycle:1 |
| JAK-SL-03 | 聖典共鳴 | 黃 | 貴重 | 問題解決 | remedy 0.6 + entropy -4 + mana:2；可代理織網 draw:2 heal:2 |
| JAK-UNI-01 | 萬能監控體 | 碧 | 稀有 | 單位 | armor:3 + damage:1；深度掃描再 +damage:2 |
| JAK-UNI-02 | 蜂群協調中樞 | 橙 | 普通 | 單位 | damage:1 + armor:1 |
| JAK-ART-01 | 元鑰神器 | 赤 | 聖骸 | 神器 | damage:3 + entropy -2；可封緘壓制 embargo:1 |

用法：`game.playCard("JAK-SL-01", [1])`。測試：`game/tests/junai.test.ts`（8 個：元資料、稀有度權重、場域色輪轉、同色 +1、事件/失衡/解決迴圈、崩潰判負、熵勝、事件計數）。

## 集散式收集系統（v5）

抽牌改為收藏制：卡牌的**稀有度**與**元素色固定在卡牌本身**（見各卡池的 `rarity` / `color` 欄位），玩家不會從全卡池隨機抽到牌。

- **取得卡牌兩條路**：
  - `game.buyCard(id)`：用「萬能幣」購買，價錢依稀有度固定（普通 50 / 稀有 120 / 貴重 300 / 聖骸 800）
  - `game.synthesizeCard(id)`：用「萬能卡牌碎片」合成，碎片費依稀有度固定（3 / 6 / 10 / 16）
- **關卡獎勵**：`game.completeLevel()`發 +100 萬能幣、+2 碎片（`LEVEL_REWARD`）
- **商店**：`game.shopCards` 每局列出最多 5 張未擁有的卡（`buildShop`，依 seed 洗牌），買或合成後自動下架；`game.refreshShop(seed?)`可手動重新整理
- **牌庫來自收藏**：開局 `collection: [...]` 選項決定收藏與牌庫內容（舊 `startingHand` 繼續當收藏種子用）
- snapshot 新增 `collection` / `shards` / `currency` / `shop`

用法：`new OmniCardGame({ collection: ["OMNI-001","OMNI-002"], currency: 200, shards: 5 })`，然後 `game.buyCard("DC01-001")` 或 `game.synthesizeCard("JAK-ART-01")`。測試：`game/tests/collection.test.ts`（9 個）。

## DC03 卡池：OMNI-CANON 聖典系列（十大原型）

設計來源：`game/design/12大萬能-OMNI-CANON.pdf`。`game/src/omnicanon-cards.ts` 收錄 10 張卡，每張對應一個場地色（赤橙黃綠青碧藍靛紫黑各一張）：

| ID | 名稱 | 色 | 稀有度 | 主要效果 |
|---|---|---|---|---|
| DC03-001 | 奧米之基·OmniBase | 赤 | 普通 | draw:1 / mana:1 |
| DC03-002 | 記憶迴廊·Memory | 橙 | 普通 | recycle:2 / event_trigger:1 |
| DC03-003 | 時間軸·Time | 黃 | 稀有 | draw:1+damage:1 / entropy:-2 |
| DC03-004 | 元件·Component | 綠 | 普通 | armor:2 / damage_reduce:1 |
| DC03-005 | 標籤·Tag | 青 | 普通 | embargo:1 + event_trigger:1 |
| DC03-006 | 證據·Evidence | 碧 | 稀有 | remedy:0.4 + draw:1 |
| DC03-007 | 代理·Agent | 藍 | 貴重 | damage:2+armor:2 / damage:3 |
| DC03-008 | 匯流排·Bus | 靛 | 稀有 | mana:2 + recycle:1 |
| DC03-009 | 閘道·Gateway | 紫 | 貴重 | embargo:2 / lockout_win:4 |
| DC03-010 | 進化·Evolution | 黑 | 聖骸 | damage:4+entropy:-3+自傷 / armor:4+heal:2 |

已註冊進 `ALL_CARDS`（牌庫權重、商店、合成價目皆自動生效）。測試：`game/tests/dc03.test.ts`（7 個：元資料與 10 色覆蓋、稀有度權重、選擇樹合法無 cycle、逐卡可打出並產生 CARD_PLAY gate、封終勝利門檻、進化爆發數值）。

DC03 追加（v1.2.0）：DC03-011 程式介面·API（青｜普通｜神器｜draw:1+event_trigger:1 / draw:1）、DC03-012 療癒·Healing（綠｜貴重｜單位｜heal:4+entropy:-2 / heal:2+remedy:0.4），聖典十二原型補齊。

## 開發者工具：自我成長分析（v1.18.0+）

函式庫層級的 `SelfAwakeningMonitor`（永恆覺醒・自我成長，功能機制，非遊戲內機制）可用於 playtest 分析：

- `game/tests/helpers/growth-sim.ts` 的 `simulateWithGrowth(count, difficulty, seedBase, monitor?)` 以無頭 autoPlay 模擬並逐局 `record({ configHash: "difficulty:<preset>", won, score })`
- `monitor.suggestConfig(5)` 自動比較各難度預設勝率；`awakeningLevel` / `awakeningLevelName` 追蹤樣本累積；`toJSON()` / `fromJSON()` 可序列化存檔
- 測試：`game/tests/growth-analytics.test.ts`；詳情記錄於 `game/design/PLAYTEST-RESULTS.md`

## RWD 遊戲介面（game/ui）

靜態單頁 UI：`index.html` + `styles.css`（mobile-first、斷點 720/1100px、深澺色主題、漸入式 44px 觸控目標、鍵盤焦點可見、prefers-reduced-motion）+ `app.js`（ES module 直連編譯後引擎）、收藏圖鑑（合成/熟練度頭鏆）、英雄養成（天賦/聖物/職業）、出征面板、PWA 可安裝/離線（manifest + sw.js）、開局難度選擇、精靈記憶面板、任務進度條、戰鬥動畫/傷害飄字、成就徽章面板、抽卡結果面板（稀有度彙總與 NEW 新卡標記）、抽卡歷史紀錄面板（「抽卡紀錄」按鈕列出最近抽卡紀錄）。本地預覽：`npm run build:ui` 後以任意靜態伺服器開啟 `game/ui/index.html`。功能：選陣營開局、點卡出牌、最佳出牌提示、精靈引導、自動出牌、攻擊、十連抽、商店購買、存檔/讀檔（localStorage + 精靈記憶）、任務面板（每日任務/完成）。測試：`game/tests/ui-smoke.test.ts`。


## 基礎牌 BASIC 與出征 EXP

`game/src/basic-cards.ts` 收錄 BASIC-001…006 六張普通基礎牌（十色輪替）。出征 EXP-01…EXP-06 見 `game/src/expedition.ts`，EXP-06「覺醒審判」為最高熟練度門檷，獎勵 DC06-004。


## DC04 卡池：深淸系列（四張）

`game/src/dc04-cards.ts` 收錄 4 張：DC04-001 深淸凝視（黑）、DC04-002 深淸低語（紫）、DC04-003 深淸壁壘（藍）、DC04-004 深淸領主（黑，雙選擇）。已註冊到 `ALL_CARDS`。測試：`game/tests/dc04.test.ts`。

## DC07 卡池：回聲系列

`game/src/dc07-cards.ts` 收錄 4 張：DC07-001 回聲啟示（黑）、DC07-002 寧護回聲（綠）、DC07-003 回響結界（橙，雙選擇 armor/recycle→draw:2）、DC07-004 永恆回聲（藍，神器）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。測試：`game/tests/dc07.test.ts`。

## DC08 卡池：星環回廊（九張）

`game/src/dc08-cards.ts` 收錄 9 張：DC08-001 星環侍從（赤，combo）、DC08-002 夜梟獵手（紫，lifesteal）、DC08-003 荊棘星盾（綠，thorns）、DC08-004 星圖連奏（藍，combo）、DC08-005 過載星砲（黃，overload）、DC08-006 墜星事件（事件，熵/失衡）、DC08-007 星環難題（問題狀況）、DC08-008 環狀封印術（黑聖骸，embargo:3→remedy+entropy:-3）、DC08-009 星象觀測（事件觸發）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。新關鍵字 lifesteal/thorns/combo/overload 由 engine 支援。測試：`game/tests/dc08.test.ts`。

## DC10 卡池：霜息谷（九張）

`game/src/dc10-cards.ts` 收錄 9 張：DC10-001 霜谷獵人（青，damage→chill）、DC10-002 結界學徒（碧，ward→armor）、DC10-003 冰裂長槍（藍，damage+chill）、DC10-004 霜息寒靈（靛，freeze）、DC10-005 吹雪陷阱（青，freeze+chill→ward）、DC10-006 極寒之結（藍，ward:5→freeze+damage）、DC10-007 山崩雪落（事件，熵/失衡）、DC10-008 霜谷迷途（問題狀況）、DC10-009 封谷之令（黑聖骸，embargo+chill→remedy+entropy:-3+ward）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。新關鍵字 freeze/ward/chill 由 engine 支援。測試：`game/tests/dc10.test.ts`。

## DC11 卡池：雷鳴澤（九張）

`game/src/dc11-cards.ts` 收錄 9 張：DC11-001 沼澤斥候（橙，damage→surge）、DC11-002 引雷木樁（黃，volt→damage）、DC11-003 急雨連發（綠，chain→damage）、DC11-004 雷鳴蟾蜍（靛，surge→damage）、DC11-005 雷雲壓頂（紫，damage+volt→chain）、DC11-006 千伏之怒（黃，damage:5+volt:5→surge）、DC11-007 雷雨交加（事件，熵/失衡）、DC11-008 沼澤陷落（問題狀況）、DC11-009 雷鳴之誓（黑聖骸，embargo+volt→remedy+entropy:-3+damage）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。新關鍵字 surge/chain/volt 由 engine 支援。測試：`game/tests/dc11.test.ts`。

## DC12 卡池：幽林深淵（九張）

`game/src/dc12-cards.ts` 收錄 9 張：DC12-001 幽林漫遊者（橙，bloom→damage）、DC12-002 毒沼孢子（青，spore→damage）、DC12-003 纏根步道（綠，root→draw）、DC12-004 花叢守衛（碧，bloom→damage）、DC12-005 毒霧漫林（紫，damage+spore→root）、DC12-006 深淵花叢（靛，spore:4→bloom:3）、DC12-007 林間迷霧（事件，熵/失衡）、DC12-008 枯枝纏足（問題狀況）、DC12-009 幽林之盟（黑聖骸，embargo→remedy+entropy:-3+heal）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。新關鍵字 bloom/spore/root 由 engine 支援（繁花回合末回血、孢粉敵攻中毒、纏根連抽）。測試：`game/tests/dc12.test.ts`。

## DC13 卡池：琉璃海灣（九張）

`game/src/dc13-cards.ts` 收錄 9 張：DC13-001 潮汐拾貝（橙，tide→damage）、DC13-002 鏡面漣漪（青，mirror→damage）、DC13-003 幕障晨霧（綠，veil→draw）、DC13-004 琉璃水母（碧，tide:3→damage）、DC13-005 鏡廳倒影（紫，damage+mirror→veil）、DC13-006 深海鏡淵（靛，mirror:3→tide:2）、DC13-007 漁火夜潮（事件，熵/失衡）、DC13-008 暗流漩渦（問題狀況）、DC13-009 海鏡之盟（黑聖骸，embargo→remedy+entropy:-3+heal）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。新關鍵字 tide/mirror/veil 由 engine 支援（潮汐回合末連抽、鏡映每張牌額外鏡傷、幕障敵攻逐層抵擋）。測試：`game/tests/dc13.test.ts`。

## DC06 卡池：巡檢系列（鵬洛審）

`game/src/dc06-cards.ts` 收錄 4 張：DC06-001 巡檢見習（赤）、DC06-002 偏差修正（青）、DC06-003 封印審問（紫，雙選擇 embargo→lockout_win）、DC06-004 永恆覺醒審判（黑聖典）。已註冊到 `ALL_CARDS`（抽卡池、商店、合成自動生效）。測試：`game/tests/dc06.test.ts`。

## DC05 卡池：十大英雄主神（獨創元素）

`game/src/hero-god-cards.ts` 收錄 10 張全部為最高稀有度「聖典」的英雄主神（DC05-001 … DC05-010），每張帶兩雙選擇，色彩涵布 9 色，測沌神為無色。已註冊到 `ALL_CARDS`（牌庫權重、商店、合成目標自動生效）。測試：`game/tests/hero-gods.test.ts`（定義 10 張、聖典稀有度、選擇樹合法與可打出）。
