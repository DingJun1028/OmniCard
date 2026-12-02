# OmniCard 無頭 Playtest 結果（精靈 autoPlay 模擬）

> 方法：`game/tests/playtest-sim.test.ts` 以萬能卡牌精靈（零算力 `autoPlayTurn` + 情境覺察）自動對局 40 場，種子 1000–1039，預設 config。

## 模擬指標（40 局）

| 指標 | 數值 |
|---|---|
| 勝率 | **100%（40/40）** |
| 平均回合數 | 9（上限 12 回合內結束） |
| 平均剩餘我方 HP | 18 / 30 |
| 平均剩餘敵方 HP | 0（均斬殺） |
| 平均出牌數 | 19 張 |
| 平均徽章數 | 2 枚 |

## 發現與解讀

1. **難度偏低（重要）**：精靈 autoPlay達 100% 勝率，且場均剩 18 血 —— 目前 PVE 過於友善。建議：
   - 敵方 HP 30 → 40+、攻擊 3 → 4，或 `enemyAttackEveryTurns: 2 → 1`
   - 降低開局法力/手牌（`startingMana` 3 → 2）
   - 所有改動皆走 `config.ts`，可快速 A/B
2. **節奏良好**：平均 9 回合結束，符合 5–8 分鐘短局預期（maxTurns=12 未觸發自然結束居多）。
3. **覺察系統有效**：徽章平均 2 枚（首勝必拿 + 封終/翻盤），敵方均被斬殺代表 `enemyLethal` + BATTLE 補刀運作正常。
4. **後續測試建議**：提高難度後重跑模擬，目標勝率落在 40–70%；再以不同牌組構築（collection 子集）比較勝率分散度，檢查是否存在單一最優構築。

## 複現方式

```bash
npx vitest run game/tests/playtest-sim.test.ts   # 印出 PLAYTEST-STATS
```
