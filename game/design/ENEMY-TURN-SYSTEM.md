# 敵方回合制設計文件（P2）

> 目標：借鏡 Legends of Runeterra 的攻防輪替，讓敵方在自己的回合行動，增加策略深度。
> 本文件為設計稿；實作時以 `config.enemyTurnEnabled` 開關，預設關閉，不影響現有行為。

## 1. 現況問題

目前回合流程為 `DRAW → MAIN → BATTLE → END`，敵方只在固定回合數自動攻擊（`enemyAttackEveryTurns`），玩家無法「回應」敵方行動，缺乏攻防來回（back-and-forth）。

## 2. 目標流程（開啟時）

```text
DRAW → MAIN(玩家出牌) → ENEMY(敵方行動) → BATTLE(玩家攻擊/防禦) → END
```

- `PHASES` 擴充為 5 段（或新增 `ENEMY` 游標），`enemyTurnEnabled: true` 時啟用。
- ENEMY 階段敵方行動：攻擊（傷害 = `enemyAttackPower`，受護甲/詛咒影響）＋ 可能的特殊行動（如敵方回復、增益，預留 `enemyActions` 表）。
- 玩家可在 ENEMY 後的 BATTLE 使用反應牌（如 `retaliate`、`spell_shield`，DC01 已有雛形）。

## 3. 實作計畫

1. `types.ts`：`PHASES` 加 `"ENEMY"`（或維持 4 段 + 布林旗標插入），`GamePhase` 對應調整。
2. `timeline.ts`：`buildTurnTimeline` 在 `enemyTurnEnabled` 時插入 ENEMY gate（`GATE::TIMELINE::OMEGA::turn::seq` 延續序號）。
3. `engine.ts`：
   - `advancePhase()` 遇到 ENEMY 時呼叫 `runEnemyPhase()`（攻擊 + 行動表）。
   - `enemyIntent` 改為「本回合 ENEMY 階段將發生的傷害」。
   -現有「固定回合數攻擊」改為 ENEMY 階段攻擊（向後相容：關閉時走舊路徑）。
4. `config.ts`：`enemyTurnEnabled: false`（預設關）、`enemyActions: string[]`（如 `["attack","heal_self:2"]`）。
5. 精靈 `assessSituation` / `suggestBestPlay`納入 ENEMY階段建議（防禦優先）。

## 4. 風險與遷移

- 所有現有測試假設 4 段流程 → 以 `enemyTurnEnabled` 預設關閉保護；開啟時另開測試線。
- 出征/回合上限邏輯需重新校準（ENEMY 佔一階段，`maxTurns` 判定不變）。
- Gate ID 序號不變（TIMELINE 序號延續），舊存檔相容（`fromJSON` 以 config 決定是否有 ENEMY gate）。

## 5. 測試計畫

- 開啟開關後：5 段流程走完、敵方在 ENEMY 階段扣血、意圖預告對應 ENEMY 行動。
- 關閉開關：現有 170+ 測試全過（回歸保護）。
- 精靈在 ENEMY 前會建議護甲/治癒。

## 6. 成本評估

約 150–250 行 engine/timeline 變動 + 20–30 個新測試；建議分兩個 PR：
1. PR-A：設計文件 + config 開關 + 流程骨架（預設關閉）
2. PR-B：敵方行動表 + 精靈整合 + 測試

## 擴充行動（v1.26.0+）

- `drain_mana:N`：敍方在 ENEMY 階段奪走玩家 N 点法力
- `shield:N`：敍方獲得 N 點甲 enemyArmor，可吸收下一次玩家攻擊（攻擊時優先扣減 enemyArmor）
