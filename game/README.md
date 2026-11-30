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
