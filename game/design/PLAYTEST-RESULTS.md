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

## 難度調校過程（config 一鍵 A/B）

| 敵方 HP | 攻擊 | 攻擊頻率 | 勝率 | 平均剩餘我方 HP |
|---|---|---|---|---|
| 30 | 3 | 每 2 回合 | 100% | 18 |
| 40 | 4 | 每 2 回合 | 100% | 7 |
| 50 | 4 | 每回合 | 0% | 7 |
| 40 | 5 | 每 2 回合 | 100% | 1 |
| 45 | 5 | 每 2 回合 | 0% | 1 |
| **42** | **5** | **每 2 回合** | **100%（bot）** | **1** |

結論：對完美資訊的精靈 bot，勝負在血量軍備競賽的懸崖邊緣（42 全勝 / 44+ 全敗）。採用 **HP 42、攻擊 5、每 2 回合**，bot 仍全勝但只剩 1 血 —— 對人類玩家會是有壓力的難度。後續若要人類端 40–70% 勝率，建議從手牌/法力或牌庫品質下手，而非再調敵方數值。

## 敵方回合制模式（v1.14+，enemyTurnEnabled）

40 局 autoPlay（種子 2000–2039）：勝率 100%、平均 12 回合（多達回合上限）、平均剩餘 5 HP —— 比經典模式（剩 1 HP 也是 100%）更緊張，節奏符合設計預期。

## 複現方式

```bash
npx vitest run game/tests/playtest-sim.test.ts   # 印出 PLAYTEST-STATS
```

## 自我成長分析（v1.18.0）

`npx vitest run game/tests/growth-analytics.test.ts` 以 SelfAwakeningMonitor 記錄各難度模擬（easy/hard）的勝率與覺醒等級，並以 `suggestConfig` 自動推議最佳難度預設。

## 陣營對決（v1.37.0）

`npx vitest run game/tests/faction-sim.test.ts` 十大陣營各 10 局 bot autoPlay，全部 10/10 勝（與經典模式一致），並用 SelfAwakeningMonitor 記錄各陣營勝率並自動推議最佳陣營。

## 難度梯度（v1.44.0）

`nightmare` 預設（HP 70 / 攻擊 8 / 每回合 / 8 回合）對 bot autoPlay 30 局勝率 0%，與 normal 100% 形成鮮魚難度。
