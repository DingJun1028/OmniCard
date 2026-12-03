# OmniCard — @junaikey/choice-gate

型別安全的選擇閘門（Choice Gate）函式庫，提供具品牌型別的 Gate ID、選擇樹、驗證、循環偵測、Git 相容 diff 與 GitHub 報告功能。適用於 TCG、選擇樹、時間線、工作流程、對話樹與執行時事件系統。

本儲存庫除了發布為 npm 套件 `@junaikey/choice-gate` 之外，也包含以此函式庫為基礎實作的 **OmniCard 萬能卡牌** 遊戲邏輯（見 `game/`）。

## 功能特色

- **Gate ID**：`GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>` 格式，品牌型別保護
- **選擇樹**：parent / child 關係的 `ChoiceGate` 樹狀結構
- **驗證**：Gate ID、選擇樹合法性檢查與統一 `ValidationError`
- **循環偵測**：`detectChoiceCycle` 防止選擇樹出現循環
- **Git 相容 Diff**：`createContextDiff`產生與 `git diff` 一致的 context diff
- **GitHub 報告**：`::error` annotation 與 Job Summary（PASS / FAIL / SKIP、`<details>`、diff 區塊）
- **自我成長**：`SelfAwakeningMonitor` 追蹤勝率並依樣本數推進覺醒等級

## 需求與安裝

- Node.js >= 20
- TypeScript 5.x（開發時）

```bash
npm install @junaikey/choice-gate
```

## Gate ID 格式

```text
GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>
```

範例：

```text
GATE::EMBARGO::DC01-001::12::001
GATE::TIMELINE::OMEGA::5::002
GATE::ARTIFACT_REPLACE::DC01-022::7::003
```

## 核心型別

```ts
type ChoiceGateId = string & { readonly __brand: "ChoiceGateId" };

interface ChoiceGate {
  gateId: ChoiceGateId;
  parentGateId?: ChoiceGateId;
  childGateIds: ChoiceGateId[];
}

interface ParsedGateId {
  raw: ChoiceGateId;
  category: string;
  source: { id: string };
  turn: number;
  sequence: number;
}
```

## 快速開始

```ts
import {
  createChoiceGateId,
  parseChoiceGateId,
  validateChoiceGateId,
  validateChoiceTree,
  detectChoiceCycle
} from "@junaikey/choice-gate";

const gateId = createChoiceGateId({
  category: "embargo",
  sourceId: "dc01-001",
  turn: 12,
  sequence: 1
});
// => "GATE::EMBARGO::DC01-001::12::001"

parseChoiceGateId(gateId);
// => { raw, category: "EMBARGO", source: { id: "DC01-001" }, turn: 12, sequence: 1 }

validateChoiceGateId(gateId); // true
validateChoiceTree(gates);    // 檢查整棵選擇樹
detectChoiceCycle(gates);     // 偵測循環
```

## API 總覽

| 分類 | 函式 |
|---|---|
| 建立 | `createChoiceGateId` |
| 正規化 | `normalizeGatePart`、`normalizeSourceId`、`normalizeGateId` |
| 解析 | `parseChoiceGateId` |
| 驗證 | `validateChoiceGateId`、`isValidChoiceGateId`、`assertChoiceGateId`、`validateChoiceTree`、`detectChoiceCycle` |
| 堆疊 | `ChoiceGateStack`、`pushChoiceGate`、`peekChoiceGate`、`popChoiceGate` |
| Diff | `createContextDiff` |
| GitHub | `formatGitHubAnnotation`、`formatGitHubError`、`formatGitHubWarning`、`renderGitHubSummary` |
| 報告 | `createGateReport`、`reportResultFromErrors`、`renderGateReport` |
| 錯誤 | `ValidationError`、`isValidationError`、`ValidationErrorCode` |
| 自我成長 | `SelfAwakeningMonitor`、`AWAKENING_LEVELS` |

## 自我成長 API（永恆覺醒）

`SelfAwakeningMonitor` 是函式庫層級的自我監控 / 自我成長工具（非遊戲內機制）：

```ts
import { SelfAwakeningMonitor } from "@junaikey/choice-gate";

const monitor = new SelfAwakeningMonitor();
monitor.record({ configHash: "deck-v1", won: true, score: 120 });
monitor.record({ configHash: "deck-v1", won: false });

monitor.sampleCount;        // 2
monitor.winRate;            // 0.5
monitor.awakeningLevel;     // 依樣本數對照 AWAKENING_LEVELS [10, 50, 200, 1000]
monitor.awakeningLevelName; // "dormant" | "spark" | "bloom" | "awaken" | "eternal"
monitor.awakened;           // 最高等級時為 true
monitor.suggestConfig(5);   // 取得樣本數 >= 5 且勝率最高的 configHash
monitor.diagnose(gates);    // 永恆警戒：內部呼叫 validateChoiceTree(gates)

const saved = monitor.toJSON();
const restored = SelfAwakeningMonitor.fromJSON(saved);
```

## OmniCard 遊戲

本儲存庫同時包含以 choice-gate 建立的 **OmniCard 萬能卡牌** TCG 遊戲邏輯：

- 卡包：DC01《監庭信使：特急專遞》、DC02《Jun.AI.Key 萬能元鑰 — 通觀層面》、DC03 OMNI-CANON 聖典系列、DC04 深淵系列、DC05 十大英雄主神、DC06 巢檢系列
- 系統：回合結構（DRAW → MAIN → BATTLE → END）、十色場域輪轉、稀有度與經濟系統、收藏、熟練度、成就、遠征、天賦與任務
- 行動追蹤：每張卡的效果是一棵 `ChoiceGate` 樹，以 `GATE::CARD_PLAY::<CARD>::<TURN>::<SEQ>` 記錄

### 網頁 UI（PWA）

`game/ui/` 提供可直接在瀏覽器遊玩的網頁介面（v1.69.0 起，支援離線 PWA）：

- 收藏圖鑑面板（所有卡牌、持有狀態、熟練度、碎片合成）
- 英雄 RPG 面板（等級/經驗、勝場、徽章、天賦、聖物裝備與升級、職業選擇）
- 遠征面板（EXP-01..06 列表、進行中進度、依熟練度選卡）
- 開局難度選擇（easy / normal / hard / nightmare）
- 精靈記憶面板（覺醒等級、樣本數、勝率、推薦配裝，支援匯出/匯入/重置）
- 任務進度條、戰鬥視覺效果（傷害/治療飄字、出牌動畫，尊重 `prefers-reduced-motion`）

編譯 UI：`npm run build:ui`（輸出至 `game/ui/`）。

詳細文件：

- [game/README.md](game/README.md) — 遊戲引擎、卡包與各系統說明
- [game/PLAYER-MANUAL.md](game/PLAYER-MANUAL.md) — 玩家手冊（勝負條件、回合結構、經濟、關鍵字）
- [game/CHANGELOG.md](game/CHANGELOG.md) — 版本更新記錄
- [game/design/](game/design) — 世界觀與卡牌設計原始文件

遊戲原始碼與測試（`game/`）不會進入發布套件，但由 `npm run typecheck:test`、`npm run test` 與 `npm run coverage` 涵蓋。

## 開發

```bash
npm ci
npm run typecheck
npm run typecheck:test
npm run test
npm run coverage
npm run build
npm run build:ui
npm run check:npmrc
npm run check:lockfile
npm run check:version
```

## 授權

MIT
