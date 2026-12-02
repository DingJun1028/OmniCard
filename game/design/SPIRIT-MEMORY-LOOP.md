# 萬能卡牌精靈・自我學習記憶閉環（Spirit Memory Loop）

> 目的：把「對戰記錄 → 自我學習 → 主動建議 → 更好的對戰」串成一個完整閉環，讓零算力精靈隨玩家成長，並在開局、對局、任務、抽卡、商店、出征、熟練度七條線上持續給出加成。

---

## 一、閉環總覽

```
autoPlayTurn / 玩家對局
        │ recordSpiritGameResult  { configHash: "faction=…|class=…", won, score: turn }
        ▼
SelfAwakeningMonitor（src/selfgrowth，library 功能機制）
        │ suggestConfigDetail：勝率主、平均回合數 tie-break
        ▼
spiritRecommendLoadout() → { factionId, classId, winRate, avgScore, samples }
        ├── 開局：未選陣營時 spiritGuide 輸出【開局建議】行（v1.48/1.49）
        ├── 對局：spiritGuide 輸出【覺醒等級】＋【自我學習建議】行（v1.46/1.47）
        ├── 巡檢：spiritAuditCard/spiritAuditDeck 以 diagnose 稽核卡牌樹（v1.50）
        ├── 每日任務：獎勵 ×questMemoryBonusMultiplier（v1.51）
        ├── 抽卡：推薦法色卡牌權重 +gachaMemoryFactionBonus（v1.52）
        ├── 熟練度：同法色卡牌 ×proficiencyMemoryColorMultiplier（v1.53）
        ├── 出征：貨幣/碎片/英雄經驗 ×expeditionMemoryBonusMultiplier（v1.54）
        └── 商店：同法色卡牌售價 ×(1-shopMemoryFactionDiscount)（v1.55）
        ▼
exportSpiritMemory() / loadSpiritMemory(json)：記憶可存檔持久化（v1.47）
```

## 二、核心元件

| 元件 | 位置 | 說明 |
|---|---|---|
| `SelfAwakeningMonitor` | `src/selfgrowth/self-awakening.ts` | library 層監控器：record / winRate / awakeningLevel(+Name) / suggestConfig(Detail) / diagnose / toJSON / fromJSON / reset |
| `spiritMemory`（模組級） | `game/src/omni-spirit.ts` | 遊戲內唯一記憶體實例 |
| 記錄 | `recordSpiritGameResult(game)`，`autoPlayTurn` 結尾自動呼叫 | configHash = `faction=<id>\|class=<id>`，score = 結束回合數 |
| 推薦 | `spiritSuggestFromMemory(minSamples=3)`、`spiritRecommendLoadout(minSamples=3)` | 前者回傳 hash 字串，後者解析為結構化建議（附 winRate/avgScore/samples） |
| 持久化 | `exportSpiritMemory()` / `loadSpiritMemory(json)` | load 對非法 JSON 或欄位型別不符安全回傳 false，不污染現有記憶 |
| 巡檢 | `spiritAuditCard(id)` / `spiritAuditDeck(ids)` | 卡牌 choices → choice-gate tree → `diagnose()`；全卡池目前 0 異常 |

## 三、可調參數（皆在 DEFAULT_GAME_CONFIG，設 1/0 即關閉）

| 參數 | 預設 | 作用線 |
|---|---|---|
| `questMemoryBonusMultiplier` | 2 | 每日任務獎勵倍率（新手任務不適用） |
| `gachaMemoryFactionBonus` | 0.5 | 抽卡同稀有度內推薦法色權重 +bonus |
| `proficiencyMemoryColorMultiplier` | 2 | 打出推薦法色卡牌的熟練度倍率 |
| `expeditionMemoryBonusMultiplier` | 2 | 出征貨幣/碎片/英雄經驗倍率 |
| `shopMemoryFactionDiscount` | 0.2 | 商店推薦法色卡牌折扣 |

共同前提：`spiritRecommendLoadout()` 有效（推薦配置樣本 ≥3）且玩家陣營/卡牌法色與推薦一致。

## 四、設計原則

1. **記憶是功能機制，不是對戰內數值**：全部收斂在 `src/selfgrowth` 與精靈模組，對戰引擎只透過推薦結果間接受益。
2. **可關閉、可持久、可稽核**：每條加成線都有獨立 config 旋鈕；記憶可 export/load；卡牌樹永久巡檢。
3. **勝率主、效率輔**：`suggestConfigDetail` 以勝率排序，同勝率時平均回合數（score）高者優先。
4. **覺醒等級**：樣本達 10/50/200/1000 → spark/bloom/awaken/eternal，`spiritGuide` 會顯示當前等級。

## 五、測試覆蓋

`game/tests/spirit.test.ts`（自我學習記憶 describe）與 `tests/selfgrowth.test.ts` 涵蓋：記錄與勝率、建議與 tie-break、持久化 round-trip 與惡意輸入拒絕、開局建議行、覺醒等級行、全卡池巡檢、任務/抽卡/熟練度/出征/商店各線加成與關閉開關。
