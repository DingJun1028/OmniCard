# OmniCard 萬能卡牌 — 玩家手冊

> 本手冊依據 `game/src/` 目前的實作撰寫（引擎 v5 收藏系統）。所有數值以程式碼為準。

## 1. 遊戲目標

扮演「迅捷神使·荷米斯」，對抗敵方（暗網 Order_Celestial）。我方初始 HP **30**，敵方 **42**（`config.enemyHp`，攻擊 5 / 每 2 回合）。

**勝利條件（其一達成即勝）：**

- 敵方 HP 降至 0
- 對敵方累積 **封終（embargo）達 4 層**：「通訊中斷」直接勝利
- 自身 **熵值降至 -10 以下**：「熵減淨化」勝利

**敗北條件（其一達成即敗）：**

- 自身 HP 降至 0
- **失衡值達 1.00**：「系統崩潰」敗北

## 2. 回合結構

### 更多功能
- **難度預設**：`new OmniCardGame({ difficulty: "easy" | "normal" | "hard" | "nightmare" })`（`DIFFICULTY_PRESETS`，可用 `config` 再覆寫）。
- **關卡進階**：`completeLevel()` 升一級，敵方 HP/攻擊依 `levelHpPerLevel` / `levelAttackPerLevel` 成長；`snapshot().level` 可查。
- **自訂牌組**：`new OmniCardGame({ deck: ["OMNI-001", ...] })` 指定牌組內容。
- **每日任務**：`game.dailyQuests(daySeed)` 依日期種子輪換 3 個任務（帶有條件進度：傷害/抽牌/封終/勝場/出牌），達成條件自動領獎，可用 `game.questProgress(id)` 檢視進度，也可 `completeQuest` 手動完成。
- **存檔/讀檔**：`game.toJSON()` 序列化整局狀態，`OmniCardGame.fromJSON(json)` 完整還原繼續玩。

### 十大獨創元素（預設關閉，以 `config` 開啟）
1. **共鳴鏈**：連續打出同色卡，每連鎖一次正效果 +1（上限 `resonanceMaxChain`）
2. **低語**：每張棄牌可被「低語」一次，回到手牌且下次免費（`whisperCard`）
3. **場地脈動**：每第 N 回合（`fieldPulseEvery`）同色加成變 +2
4. **羈絆組合**：`bondPairs` 中的組合同時在手牌時，其中一方費用 -1
5. **映象護盾**：敵方意圖 ≥ `mirrorIntentThreshold` 時，護甲 +意圖/2
6. **時間回溯**：每局 `rewindUsesPerGame` 次，撤回上一張出牌並退費（`rewind()`）
7. **典範進化**：卡牌達最高熟練度（典範）後，正效果 +1
8. **聖域祝福**：回合開始時 HP ≥ `sanctumHpThreshold`，法力 +`sanctumManaBonus`
9. **封終詛咒**：每層封終使敵方下一次攻擊 -`cursePerEmbargo`
10. **預知之眼**：回合開始預告牌庫頂牌（`foresightEnabled`）


- **短局上限**：`config.maxTurns`（預設 12 回合），達上限以雙方 HP 比較判勝負（`0` = 無上限）。
- **保留法力**：回合結束依 `bankedManaRatio` 保留部分法力（上限 `bankedManaCap`），下回合開始加入（預設關閉 0）。
- **成就徽章**：達成條件（首勝 / 單場封終 4 層 / 落後 10 血翻盤 / 完成 EXP-04 / 集齊 12 張聖典）獲得徽章，每枚徽章本局傷害 +`achievementDamageBonus`。見 `game/src/achievements.ts`。

每回合依序經過四個階段（`PHASES`）：

```text
DRAW → MAIN → BATTLE → END
```

- **法力（mana）**：第 N 回合的最大法力 = N，上限 **10**。回合開始時回滿並重置護甲。
- **敵方回合制**（`config.enemyTurnEnabled`，預設關閉）：開啟後流程為 DRAW→MAIN→ENEMY→BATTLE→END，敵方在 ENEMY 階段依 `enemyActions` 行動（`attack` / `heal_self:N` / `buff_attack:N` / `drain_mana:N` / `shield:N`）；精靈會在 MAIN 提示預備防禦（`enemyPhaseAhead`）。
- **敵方意圖**：`snapshot().enemyIntent`會預告下一個攻擊回合的敵方傷害（已扣除待生效的減傷/先攻壓制）。
- **抽牌**：每回合開始抽 1 張；開局手牌 **4 張**，手牌上限 **10 張**。
- **牌庫**：預設 12 張，依稀有度權重 4/3/2/1（普通/稀有/貴重/聖骸）隨機組成；牌庫抽完會將棄牌堆洗回。

## 3. 卡牌與選擇樹

每張卡牌是一棵**選擇樹（Choice Tree）**：打出卡牌時選擇一條路徑，路徑上的每個選擇依序生效。

```ts
const game = new OmniCardGame({ startingMana: 3 });
game.startTurn();                                  // 回合 1，DRAW
game.advancePhase();                               // 進入 MAIN
const played = game.playCard("OMNI-001", [1, 2]);  // 選擇 1 → 其子選擇 2
// played = ["GATE::CARD_PLAY::OMNI-001::1::001", "GATE::CARD_PLAY::OMNI-001::1::002"]
```

- 基礎卡 `OMNI-001/002/003` 與 6 張普通基礎牌 `BASIC-001~006`（六色各一張，費用皆 1：傷害/抽牌/法力/護甲/治癒/回收）：抽牌 / 傷害 / 護甲的入門選擇。
- 卡包 **DC01**（荷米斯卡池）：DC01-001 迅捷神使（速攻+先攻+封終）、DC01-002 雅典娜（2/8）、DC01-003 阿波羅（4/2）、DC01-004 阿瑞斯（5/4）、DC01-005 黑帝斯（4/7）、DC01-005A 界域超越者（覺醒形況 4/4）。
- 卡包 **DC02**（Jun.AI.Key）：10 色領域機制卡（事件、問題狀況、問題解決、單位、神器），見下方關鍵字。
- 卡包 **DC03**（OMNI-CANON 聖典系列）：12 張原型卡，覆蓋全部 10 個場地色——奧米之基（抽牌/法力）、記憶迴廊（回收/事件）、時間軸（抽牌+傷害/降熵）、元件（護甲/減傷）、標籤（封終+事件）、證據（解決+抽牌）、代理（傷害+護甲）、匯流排（法力+回收）、閘道（封終 2 / 封終達 4 直勝）、程式介面（抽牌+事件/再抽）、療癒（回復+降熵，或回復+解決失衡）、進化（聖杯：爆發傷害降熵自傷，或護甲+回復）。
- 卡包 **DC04**（深淸系列）：4 張（深淸凝視/低語/壁壘/領主），色彩涵布 9 色。
- 卡包 **DC05**（十大英雄主神）：10 張全部聖典稀有度，每張雙選擇。

### 顏色共鳴

場地每回合輪轉 **10 色**（赤 橙 黃 綠 青 磁 藍 非 紫 黑）。打出與當前場地同色的卡，**該卡所有效果數值 +1**。

## 4. 新手任務與萬能卡牌精靈

- **新手任務**：開啟遊戲後完成 `NEWBIE-001` 任務（`game.completeQuest("NEWBIE-001")`）即可獲得一套**新手牌組**（OMNI-001/002/003 + DC03-001/005，另有 100 萬能幣）。後續任務（首次引導通關、收藏家之路）提供更多獎勵。
- **引導通關獎勵**：`game.completeLevel()` 除了 +100 萬能幣 / +2 碎片，還會直接獲得一張未擁有的卡牌。
- **萬能幣**：可透過關卡/任務賺取（遊戲金幣），也可購買充值（`game.purchaseOmniCoins(n)`）。
- **萬能卡牌精靈（零算力 AI，純規則不耗模型算力）**：
  - `spiritGuide(game)` — 全程引導新手每個遊戲階段
  - 自我學習：`spiritGuide` 會依 autoPlayTurn 累積的對戰記錄，主動輸出勝率最高的陣營+職業推薦行（spiritSuggestFromMemory）。
  - 記憶持久化：`exportSpiritMemory()` / `loadSpiritMemory(json)` 可將自我學習記憶存入存檔並於居載回（非法資料安全拒絕）；`spiritGuide` 會顯示【覺醒等級】行。
  - 開局建議：`spiritRecommendLoadout()` 回傳記憶最佳 {factionId, classId, winRate, samples}；未選陣營時 `spiritGuide` 會輸出【開局建議】行。
  - 雙維度統計：建議結果附 `avgScore`（平均回合數），勝率相同時以平均分高者優先；library 端可用 `suggestConfigDetail()` 取得完整統計。
  - 永恆覺醒巡檢：`spiritAuditCard(id)` / `spiritAuditDeck(ids)` 以記憶體的 `diagnose` 稽核卡牌選擇樹（偵測迴圈/缺父節點），`autoPlayTurn` 會把手牌異常列入備註。
  - 壓力測試：`game/tests/memory-loop-sim.test.ts` 跨十大陣營模擬自動對局，驗證記憶閉環端到端（收斂/覺醒/持久化/開局建議）。
  - DC06 巡檢系列：4 張新卡（巡檢見習/偏差修正/封印審問/永恆覺醒審判），稀有度 普通→聖典，類別「鵬洛審」，已自動進抽卡池與巡檢。
  - 成就：集齊 4 張 DC06 卡牌獲得 ACH-DC06-ALL「巡梪大成」（滿足全部成就時自動頒發 ACH-ALL）。
  - EXP-06「覺醒審判」：最高熟練度門檷，8 回合結算，獎勵 1500 萬能幣 + 24 碎片 + DC06-004，並頒發 ACH-EXP-06。
  - DC07 回聲系列：4 張新卡（回聲啟示/寧護回聲/回響結界/永恆回聲），稀有度 普通→貴重，主題 recycle/draw/heal，已自動進抽卡池與巡檢。
  - 成就：集齊 4 張 DC07 卡牌獲得 ACH-DC07-ALL「回聲大成」。
  - 共鳴鏈：預設 `resonanceMaxChain = 3`，同回合連續打出同色卡，第 2 張起效果 +1、上限 +2；設 1 關閉。
  - 精靈評分：`suggestBestPlay` 會把共鳴鏈潛力納入評分（同色連鏈卡 +0.5/鏈）。
  - 提示行：對局中鏈長 ≥ 2 時 `spiritGuide` 會顯示共鳴鏈提示，提醒同色連打可再加成。
  - 記憶任務加成：每日任務獎勵在陣營與記憶推薦一致時乘 `questMemoryBonusMultiplier`（預設 2 倍，設 1 關閉）；新手任務不適用。
  - 抽卡記憶加成：記憶推薦陣營的法色卡牌在同稀有度抽卡權重 +`gachaMemoryFactionBonus`（預設 0.5，設 0 關閉）。
  - 熟練度記憶加成：打出記憶推薦陣營的法色的卡牌，熟練度 +`proficiencyMemoryColorMultiplier` 倍（預設 2，設 1 關閉）。
  - 出征記憶加成：陣營與記憶推薦一致時，出征的貨勵/碎片/英雄經驗乘 `expeditionMemoryBonusMultiplier` 倍（預設 2，設 1 關閉）。
  - 商店記憶折扣：記憶推薦陣營法色的卡牌售價享 `shopMemoryFactionDiscount` 折扣（預設 8 折，設 0 關閉）。
  - `explainDeck(collection)` / `explainCard(id)` — 牌組完整解說
  - `assessSituation(game)` — 當下戰場覺察（致命威脅/封終將達標/失衡危險/敵方可斬殺/任務與出征狀態 + 提示）
  - `suggestBestPlay(game)` — 最佳實踐出牌提示（卡牌 + 路徑 + 原因），會依覺察結果調整權重（危急時優先護甲/治癒/減傷，封終將達標時優先 embargo/lockout_win 等）
  - `autoPlayTurn(game)` — 交付精靈自動出牌直到回合結束

## 5. 稀有度與經濟系統

> 所有數值引數（HP、法力上限、勝負門檻、價目、權重等）集中在 `game/src/config.ts` 的 `DEFAULT_GAME_CONFIG`，可用 `new OmniCardGame({ config: {...} })` 區域性覆寫。

稀有度固定在卡牌本身（不看全場卡池機抽）：

| 稀有度 | 牌庫權重 | 商店價格（萬能幣） | 合成費用（碎片） |
|---|---|---|---|
| 普通 | 4 | 50 | 3 |
| 稀有 | 3 | 120 | 6 |
| 貴重 | 2 | 300 | 10 |
| 聖骸 | 1 | 800 | 16 |
| 聖典 | 1 | 2000 | 30 |

- **取得卡牌**：`game.buyCard(id)` 用萬能幣購買；`game.synthesizeCard(id)` 用萬能卡牌碎片合成。
- **關卡獎勵**：`game.completeLevel()` → +100 萬能幣、+2 碎片。
- **商店**：每局最多列出 5 張未擁有的卡（依 seed 洗牌），購買或合成後自動下架；可用 `game.refreshShop(seed?)` 手動重新整理。
- **收藏冊**：開局以 `collection: [...]`決定收藏內容（舊的起始手牌種子會繼續沿用於收藏子選項）。

## 6. 卡牌熟練度（收藏要素）

每張卡牌有熟練度，依**出戰場次**累積經驗值，達標後晉級，晉級卡效果數值 +1（每級）：

| 等級 |頭銜 | 累積出戰次數 |
|---|---|---|
| 0 | 新手 | 0 |
| 1 | 專家 | 10 |
| 2 | 楷模 | 100 |
| 3 | 大師 | 1000 |
| 4 | 典範 | 10000 |

進階標準為 10 / 100 / 1000 / 10000 / 100000 出戰次數（`proficiencyRankThresholds`，上限封頂於最高頭銜 典範）。

可用 `game.proficiencyOf(id)` / `game.proficiencyRank(id)` 查詢；門檻與加成集中在 `config.ts`（`proficiencyRankThresholds` / `proficiencyBonusPerLevel` / `proficiencyMaxLevel`）。

## 7. 出征（耐玩度）

派**達最高熟練度（典範，level 4）**的卡牌出征，經過數個回合後領取獎勵，可重複挑戰：

| ID | 名稱 | 回合數 | 獎勵 |
|---|---|---|---|
| EXP-01 | 初階秘境（門檻：專家） | 1 | +150 萬能幣 |
| EXP-02 | 深淵迴廊（門檻：大師） | 2 | +300 萬能幣、+4 碎片 |
| EXP-03 | 聖典遠徵（門檻：典範＝最高階） | 3 | +500 萬能幣、+8 碎片、卡牌 DC03-009 |
| EXP-04 | 終烉深境（需檻：典範＝最高階） | 5 | +800 萬能幣、+12 碎片、卡牌 DC03-010 |
| EXP-05 | 主神試煉（需檻：典範 + 已選陣營） | 7 | +1200 萬能幣、+20 碎片、所選陣營主神卡 DC05 |

用法：`game.startExpedition("EXP-02", "OMNI-001")`（未達門檻會擲回 `Proficiency Too Low`）。出征為階梯門檻：EXP-01=專家、EXP-02=大師、EXP-03/EXP-04=典範（`config.proficiencyMaxLevel`，最高階終極出征）。

## 8. 效果關鍵字

| 關鍵字 | 效果 |
|---|---|
| `damage:n` | 對敵方造成 n 傷害（護甲先吸收） |
| `armor:n` | 獲得 n護甲（回合開始重置） |
| `draw:n` | 抽 n 張牌 |
| `mana:n` | 獲得 n 法力 |
| `heal:n` | 回復自身 n HP |
| `recycle:n` | 回收 n 張棄牌 |
| `embargo:n` | 給敵方累積 n 層封終（達 4 層勝利） |
| `lockout_win:n` | 若敵方封終 ≥ n，直接勝利 |
| `event_trigger:n` | 累積 n 次事件計數（DC02 機制） |
| `imbalance:x` | 失衡 +x（達 1.00 敗北） |
| `remedy:x` | 降低失衡 x |
| `entropy:n` | 熵值 +n；達 -10 以下勝利 |
| `damage_self:n` | 自傷 n |
| `damage_reduce:n` / `mana_drain:n` | v3 新增防禦類效果 |

卡牌術語：速攻、先攻、封終 X、衝刺、劇幕、回手、渙空（見 `game/design/` 原始檔案）。

## 9. 行動追蹤（Gate ID）

每個選擇與回合階段都有唯一 Gate ID，方便記錄與回放：

```text
GATE::CARD_PLAY::<卡牌ID>::<回合>::<序號>
GATE::TIMELINE::OMEGA::<回合>::<序號>     // 回合階段 DRAW → MAIN → BATTLE → END
```

可透過 `game.snapshot()` 取得完整狀況（回合、階段、法力、HP、手牌、場上選擇路徑 `activePath`、收藏、貨幣、商店等）。

## 10. 快速上手

```ts
import { OmniCardGame } from "./game/src/index.js";

const game = new OmniCardGame({ startingMana: 3, collection: ["OMNI-001", "OMNI-002"], currency: 200 });
game.startTurn();
game.advancePhase();                    // MAIN
game.playCard("OMNI-002", [1]);         // 造成 2 傷害
game.advancePhase();                    // BATTLE
game.attackEnemy(2);
game.buyCard("DC01-001");               // 用萬能幣購買
game.completeLevel();                   // +100 萬能幣、+2 碎片
console.log(game.snapshot());
```

祝遊戲愉快！


- 裝備（聖物）升級：`game.upgradeRelic(slot)` 最高 5 級，加成隨級級增。
：`game.equipRelic(id)` 購買並裝備到武器/護甲/護符槽位，永久加成（傷害/護甲/法力/勝利回滿）；見 `game/src/relics.ts`。

- 英雄職業：`game.chooseClass("warrior" | "mage" | "rogue")` 開局可選一次，永久加成（戰士 +5 HP +1 傷害，法師 +2 法力，盜賊 +2 HP +1 法力 +1 傷害）。

- 十大陣營：`game.chooseFaction(colorOrId)` 選一種元素法色（赤/橙/黃/綠/青/碧/藍/靛/紫/黑），永久陣營，場地色與陣營同色時攻擊 +1；精靈會化身該陣營對應英雄主神（`spiritPersona`/`spiritGuide` 會以主祝名稱輸出指導）。

## 11. RPG 養成（英雄經驗 + 天賦）

- 英雄經驗：勝利 +50 EXP、完成任務 +20 EXP、完成遠徵 +40 EXP（`config.heroExp*`）；累積達標準 [100, 300, 600, 1000, 2000] 升級，每級 +3 HP 回滿 +50 萬能幣。查詢：`game.heroProgress`。
- 天賦（`game.buyTalent(id)`）：生命強化 (+3 HP/級)、法力深湣 (+1 法力上限/級)、商人精明 (購買/抽卡 10% 折/級)、學者素裝 (+20% 經驗/級)。
- 萬能聖典抽卡（`game.gachaPull(times)`)：每次消費 100 萬能幣（可用遊戲幣或購買的萬能幣），抽出 10 張卡，機率與牌庫權重一致（普通 8 / 稀有 6 / 貴重 4 / 聖骸 2 / 聖典 1），稀有度與強度成正比。每次十連保底至少至少稀有以上（`config.gachaPityRarity`）。
