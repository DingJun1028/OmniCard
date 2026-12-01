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

- `game/design/` 放世界觀與卡牌設計原始文件（AIOS 融合矩陣 v5.0、OMNI-CANON 聖典、荷米斯角色解析 ×2），見 `game/design/README.md`
- `game/src/design-cards.ts` 把首波卡池 DC01（《維度信使：特急專遞》）寫成 `OmniCardDef`：DC01-001 迅捷神使·荷米斯（3費）、DC01-002 雅典娜（5費）、DC01-003 阿波羅（4費）、DC01-004 阿瑞斯（5費）、DC01-005 黑帝斯（6費）、DC01-005A 界域超越者·荷米斯覺醒（5費）
- engine 的 `playCard` 會先查 OMNI 卡表，再查 DC01 卡表，所以 `game.playCard("DC01-001", [1, 2])` 直接可用
- 測試：`game/tests/design-cards.test.ts`（choice tree 合法無 cycle）、`game/tests/design-cards-engine.test.ts`（實際出牌產生 `GATE::CARD_PLAY::DC01-001::...`）
