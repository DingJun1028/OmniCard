## v1.93.0
- DC19 輝光聖所卡池（9 張：輝刃凝光/祝福聖泉/光幕彌天/聖痕灼印/曙光禮贊/穹頂神罰/暮光禱言/寂靜光暈/光誓之裁），已註冊到 ALL_CARDS
- 新關鍵字：radiance（聖輝，回合結束對敵方造成累積層數傷害並清零）、blessing（祝福，回合結束回復累積層數生命並清零）、judgment（神罰，消耗全部聖輝層，每層額外 2 傷害）
- 聖輝/祝福狀態進 toJSON/fromJSON 遊戲存讀檔
- 測試：game/tests/dc19.test.ts

## v1.85.0
- DC13 琉璃海灣卡池（9 張：潮汐拾貝/鏡面漣漪/幕障晨霧/琉璃水母/鏡廳倒影/深海鏡淵/漁火夜潮/暗流漩渦/海鏡之盟），已註冊到 ALL_CARDS
- 新關鍵字：tide（潮汐，回合結束每層抽 1 張）、mirror（鏡映，每打出 1 張牌額外 1 鏡傷並消耗）、veil（幕障，敵方攻擊每層抵擋 1 傷並消耗）
- 成就 ACH-DC13-ALL（集齊 DC13）、出征 EXP-12「琉璃海灣遠征」（獎 DC13-009 + ACH-EXP-12）
- 潮汐/鏡映/幕障狀態進 toJSON/fromJSON 存讀檔
- 測試：game/tests/dc13.test.ts

## v1.82.0
- DC10 霜息谷卡池（9 張：霜谷獵人/結界學徒/冰裂長槍/霜息寒靈/吹雪陷阱/極寒之結/山崩雪落/霜谷迷途/封谷之令），已註冊到 ALL_CARDS
- 新關鍵字：freeze（凍結，敵方跳過攻擊）、ward（結界，優先於護甲抵擋傷害）、chill（寒蝕，敵方攻擊力永久降低，最低 1）
- 成就 ACH-DC10-ALL（集齊 DC10）、出征 EXP-09「霜息谷遠征」（獎 DC10-009 + ACH-EXP-09）
- 凍結/結界狀態進 toJSON/fromJSON 存讀檔
- 測試：game/tests/dc10.test.ts

## v1.81.0
- DC09 燼痕港卡池（9 張：碼頭苦力/港口火把手/鑄甲殘片/焦土收割者/港灣烈焰/碎盾重錘/燼痕港大火/碼頭騷亂/封港令），已註冊到 ALL_CARDS
- 新關鍵字：shatter（碎甲，破除敵方護盾、溢出直擊生命）、execute（斬殺，敵方血量低於門檻百分比直接擊殺）、burn（燃燒，下回合開始時爆發）
- 成就 ACH-DC09-ALL（集齊 DC09）、出征 EXP-08「燼痕港遠征」（獎 DC09-009 + ACH-EXP-08）
- 測試：game/tests/dc09.test.ts

﻿## v1.80.0
- DC08 星環回廊卡池（9 張：星環侍從/夜梟獵手/荊棘星盾/星圖連奏/過載星砲/墜星事件/星環難題/環狀封印術/星象觀測），已註冊到 ALL_CARDS
- 新關鍵字：lifesteal（吸血）、thorns（荊棘反彈，敵方攻擊時觸發）、combo（本回合第二張起額外傷害）、overload（出牌後法力歸零立即引爆傷害）
- 成就 ACH-DC08-ALL（集齊 DC08）、出征 EXP-07「星環遠征」（獎 DC08-008 + ACH-EXP-07）
- 測試：game/tests/dc08.test.ts

## v1.79.0
- 抽卡紀錄：引擎快照新增 gachaHistory（回合、抽到的卡、新卡數、花費，上限 20 筆），UI 新增「抽卡紀錄」按鈕與面板，存讀檔保留
- 修正文案：陣營口號與英雄神卡選項的錯別字（燃燒他方、魔性肆虐、拔劍、饗食、永痕），DC05-010 補上場地色「靛」

## v1.78.0
- UI 抽卡結果面板：十連抽後列出每張卡與稀有度、NEW 新卡標記、稀有度彙總與花費/現有萬能幣；UI smoke 更新

## v1.77.0
- UI 成就徽章面板：列出全部 ACHIEVEMENTS、已得/未得狀態（badgesEarned）與每枚徽章本局傷害加成；UI smoke 更新

## v1.76.0
- UI 戰鬥視覺：傷害/治療飄字、出牌動畫（遵守 prefers-reduced-motion）；UI smoke 更新

## v1.75.0
- UI 任務進度條（questProgress current/target，progress 元件）；UI smoke 更新

## v1.74.0
- UI 精靈記憶面板：覺醒等級/樣本/勝率/推薦配置視覺化，支援記憶匯出/匯入/重置；UI smoke 更新

## v1.73.0
- UI 開局難度選擇（easy/normal/hard/nightmare，實效專選項對入 dialog）；UI smoke 更新

## v1.72.0
- UI PWA 化：manifest.webmanifest（standalone 可安裝）+ icon.svg + sw.js（離線快取，核心預存 core 與 dist 動態快取）；UI smoke +1

## v1.71.0
- UI 出征面板：列出 EXP-01…06、進行中進度、選卡出征（availableExpeditions/startExpedition）；UI smoke 更新

## v1.70.0
- UI 英雄養成面板：等級/EXP/陣營勝場/徽章、天賦升級（buyTalent）、聖物裝備+升級（equipRelic/upgradeRelic）、職業（chooseClass）；UI smoke 更新

## v1.69.0
- UI 收藏圖鑑：列出全卡池、擁有狀態、熟練度頭銷與未擁有卡碎片合成（synthesizeCard）；UI smoke 測試更新

## v1.68.0
- UI 任務面板：「每日任務」領取 + 可完成任務列表（availableQuests/completeQuest/dailyQuests）；UI smoke 測試更新

## v1.67.0
- UI 存檔/讀檔：localStorage 存專局（toJSON/fromJSON）與精靈記憶（export/loadSpiritMemory）；UI smoke 測試更新

## v1.66.0
- 新增 RWD 遊戲介面 `game/ui/`（mobile-first + 720/1100px 斷點、深淺色、漸入式觸控目標、focus-visible、prefers-reduced-motion）；app.js 驅動 engine 與精靈：出牌/最佳提示/引導/自動出牌/攻擊/十連抽/商店；新增 `build:ui` 指令碼與 UI smoke 測試 +4

## v1.65.0
- 平衡壓力測試（共鳴啟用後）：十大陣營各 5 場 bot 勝率 normal 100% / nightmare 0%，難度極度仍然正確；測試 +1

## v1.64.0
- spiritGuide顯示共鳴鏈提示：鏈長 ≥ 2 時輸出「共鳴鏈 xN（色彩 …）：繼續打出同色卡可再 +1」；測試 +1

## v1.63.0
- 精靈出牌評分納入共鳴鏈：新增 engine.resonanceChain 公開讀值，suggestBestPlay 對同色連鏈卡加權（+0.5/鏈）；測試 +1

## v1.62.0
- 共鳴鏈預設啟用：resonanceMaxChain 1→3，連續打出同色卡牌時後續卡牌效果 +1/鏈（上限 2），並記錄「共鳴鏈 xN」log；測試 +2（含舊設定關閉回歸）

## v1.61.1
- docs 回歸審查：README 補上基礎牌 BASIC 與出征 EXP-01…06 彙章（與卡池/手冊/設計檔案對齊）

## v1.61.0
- 新成就 ACH-DC07-ALL「回聲大成」：集齊全部 4 張 DC07 回聲系列卡牌；測試 +1

## v1.60.0
- 新卡包 DC07「回聲系列」：4 張卡（回聲啟示/寧護回聲/回響結界/永恆回聲），普通→貴重，含 recycle/draw 連鏈；已註冊 ALL_CARDS，巡檢 0 異常；測試 +3

## v1.59.0
- 新出徵 EXP-06「覺醒審判」（最高熟練度門檷，8 回合，獎 1500 萬能幣 + 24 碎片 + DC06-004 永恆覺醒審判）與成就 ACH-EXP-06；測試 +1

## v1.58.0
- 新成就 ACH-DC06-ALL「巡梪大成」：集齊全部 4 張 DC06 卡牌即獲得徽章（自動觸發 ACH-ALL 檢查）；測試 +1

## v1.57.0
- 新卡包 DC06「巡檢系列」（鵬洛審）：4 張卡（普通→聖典遞升），含 embargo→lockout_win 連鏈；已註冊 ALL_CARDS，全卡池巡檢 0 異常；測試 +3

## v1.56.0
- 壓力測試：新增 memory-loop-sim（十大陣營各 3 場自動對局，驗證記憶收斂、覺醒升級、持久化 round-trip、開局建議行）；測試 +1

## v1.55.1
- 設計檔案：新增 game/design/SPIRIT-MEMORY-LOOP.md（自我學習記憶閉環設計總覽，含七條加成線/可調引數/持久化/巡檢）；design README 檔案清單更新

## v1.55.0
- 商店購買讀取記憶推薦：推薦陣營法色卡牌售價享 shopMemoryFactionDiscount 折扣（預設 0.2，設 0 關閉）；測試 +1

## v1.54.0
- 出征獎勵讀取記憶推薦：陣營與推薦一致時出征貨勵/碎片/英雄經驗乘 expeditionMemoryBonusMultiplier（預設 2，設 1 關閉）；測試 +1

## v1.53.0
- 熟練度讀取記憶推薦：打出推薦陣營法色卡牌時熟練度乘 proficiencyMemoryColorMultiplier（預設 2，設 1 關閉）；測試 +1

## v1.52.0
- 抽卡讀取記憶推薦：新增 gachaMemoryFactionBonus（預設 0.5），記憶推薦陣營法色卡牌在同稀有度內權重 +bonus；pullCardId/pullCardIdAtLeast 支援 weightBonus；測試 +4

## v1.51.0
- 記憶閉環打通任務獎勵：每日任務完成時，若陣營與記憶推薦一致，獎勵乘上 questMemoryBonusMultiplier（預設 2，可配置為 1 關閉）；新手任務不適用；測試 +1

## v1.50.0
- 永恆覺醒巡檢接進對局：新增 spiritAuditCard / spiritAuditDeck（以 SelfAwakeningMonitor.diagnose 稽核卡牌 choice tree，全卡池目前 0 異常），autoPlayTurn 附帶巡檢備註；測試 +1

## v1.49.0
- 雙維度開局建議：SelfAwakeningMonitor 新增 suggestConfigDetail()（configHash/n/wins/winRate/avgScore，suggestConfig 改為委派）；spiritRecommendLoadout 回傳 avgScore，開局建議行顯示平均回合數；測試 +3

## v1.48.0
- 開局依記憶自動建議：新增 spiritRecommendLoadout() 將記憶推薦解析為結構化陣營+職業建議，未選陣營時 spiritGuide 輸出【開局建議】行；測試 +1

## v1.47.0
- 精靈記憶持久化：新增 exportSpiritMemory / loadSpiritMemory（存檔匯出/載入，非法 JSON 安全拒絕），spiritMemoryStats 露出 awakeningLevelName，spiritGuide 顯示覺醒等級行；測試 +1

## v1.46.0
- 精靈自主動輸出自我學習建議行（基於歷史對戰記錄勝率推薦最佳陣營+職業配置）；測試 +1

## v1.45.0
- 精靈自我學習（junaikey 學習迴圈）：autoPlayTurn 結果錄入 SelfAwakeningMonitor，新增 spiritMemoryStats / recordSpiritGameResult / spiritSuggestFromMemory / resetSpiritMemory；測試 +1，設計檔案記錄

## v1.44.1
- 手冊審查：補敵方 drain_mana/shield 說明與聖物升級

## v1.44.0
- 新增難度預設 nightmare（HP70/攻擊8/每回合/預設）；模擬驗證 bot 勝率 0%（normal 100%）；測試 +1，手冊/PLAYTEST 更新

## v1.43.0
- 每日任務新增「聖典抽卡」條件（DAILY-GACHA，十連抽 1 次）；gachaPull 觸發 tickQuestStat("gacha")；測試 +1

## v1.42.0
- 主神場地共鳴：DC05 卡在自身法色場地上時 damage/piercing 額外 +1（疊上場地同色 +1）；測試 +1

## v1.41.0
- 新增主神試煉 EXP-05（需典範 + 已選陣營，7 回合），獎勵所選陣營的 DC05 主神卡（未選陣營則預設 DC05-001）；測試 +2，手冊更新

## v1.40.0
- 每日任務新增「升級聖物」條件（DAILY-UPGRADE，目標 2 次）；upgradeRelic 觸發 tickQuestStat；測試 +1（與其他條件互動尋收散）

## v1.39.0
- 聖物強化：`upgradeRelic(slot)` 變數升級（最大 5 級），加成數度隨級級增，耗費隨現級增長，存檔還原；測試 +3

## v1.38.0
- 主神召喚語錄：打出 DC05 卡時輸出該陣營主神召喚語（FACTIONS.summonQuote）；測試 +2

## v1.37.0
- 陣營對決 playtest：十大陣營各 10 局 autoPlay 全勝，SelfAwakeningMonitor 記錄/推議最佳陣營；測試 +1，PLAYTEST-RESULTS.md 記錄

## v1.36.0
- 陣營專屬成就徽章：ACH-FANG（選擇陣營）與 ACH-FANG-03（陣營 3 勝）；factionWins 存檔還原；ACH-ALL 測試動態列舉；測試 +1

## v1.35.0
- 十大陣營：10 種元素法色對應 10 位英雄主神（DC05），`chooseFaction()` 開局可選一次，場地同色 +1 傷害；精靈化身陣營主神（`spiritPersona`，`spiritGuide` 字首為主祝名稱+格言）；存檔還原；測試 +4，手冊更新

## v1.34.0
- 精靈配裝建議：`assessSituation` 新增 `loadoutHints`（未選職業/裝備空槽/未購天賦時提示），`spiritGuide` 同步輸出；測試 +2

## v1.33.0
- 新增成就徽章 ACH-ALL（成就大師）：集齊其他所有徽章時自動頒發；測試 +1

## v1.32.1
- 檔案審查（junaikey 準則）：機密掃測潔數、版本一致，訡2 game/README DC04 章節、手冊 DC04/DC05 卡包說明

## v1.32.0
- 英雄職業（戰士/法師/盜賊）：`chooseClass()` 開局可選一次，永久職業加成，存檔還原；測試 +4，手冊更新

## v1.31.0
- 裝備聖物系統：武器/護甲/護符 三槽，`equipRelic()` 購買裝備，永久加成（傷害/護甲/法力/勝利回滿），存檔還原；測試 +4，手冊更新

## v1.30.0
- 抽卡保底：每次十連至少至少稀有以上（`config.gachaPityRarity`）；測試 +1，手冊更新

## v1.29.0
- 萬能聖典抽卡：`gachaPull(times)` 每次 10 張，機率與牌庫權重共用 rarityWeight（普通8/稀有  6/貴重 4/聖骸 2/聖典 1），稀有度與強度成正比（cardPower 度量）；RPG 養成：英雄經驗等級 + 4 天賦（生命/法力/商人/學者），存檔還原；測試 +5，手冊更新

## v1.28.0
- 新增獨創元素 DC05：十大英雄主神（10 張，全部聖典稀有度，雙選擇）；修正稀有度權重測試為權重性驗證；測試 +3，README 更新

## v1.27.0
- 精靈情境感知增加任務進度：`assessSituation` 新增 `questHints`（各每日任務進度 current/target），差一步達成時給出提示；測試 +1

## v1.26.0
- 敍方行動擴充：`drain_mana:N`（奪法力）與 `shield:N`（敍方 enemyArmor 護盾）；CombatState 增加 enemyArmor，隔擊攻擊時優先扣減；附快照存檔還原；測試 +2，設計檔案更新

## v1.25.0
- 每日任務增加條件進度追蹤（傷害/抽牌/封紲/勝場/出牌）：達成條件自動領獎，`questProgress(id)` 查詢，questStats 可存檔還原；測試 +3，手冊更新

## v1.24.0
- 新增成就徽章 ACH-EXP-04（終烉征服者，完成 EXP-04）與 ACH-CANON-12（聖典收藏家，集齊 12 張 DC03）；手冊更新

## v1.23.0
- 新增終極遠徵 EXP-04（終烉深境）：需最高熟練度（典範）、5 回合，獎 800 萬能幣 + 12 碎片 + DC03-010；玩家手冊更新

## v1.22.0
- SelfAwakeningMonitor 的 `suggestConfig` 增加 score tie-break（勝率相同時以平均 score 取勝）；SelfAwakeningSnapshot 增加 score 欄位，fromJSON 對舊格式容；增加 tie-break 測試

## v1.21.0
- SelfAwakeningMonitor 增加 `reset()`（明確標記新賽季，record 仍只累積不覆寫）

## v1.20.0
- 檔案：game/README.md 新增「開發者工具：自我成長分析」章節，記載 SelfAwakeningMonitor 用於 playtest 分析的用法

## v1.19.0
- 測試缺口補齊：新增 tests/edge-cases.test.ts 覆蓋 normalize 非字串輸入、ValidationError toJSON/isValidationError、堆擔空棧等邊界；整體覆蓋率 90.38% → 95%

## v1.18.0
- 開發側 playtest 自我成長分析：`game/tests/helpers/growth-sim.ts` 以 SelfAwakeningMonitor 記錄各難度預設模擬戰結果，`suggestConfig` 自動比較最佳難度；PLAYTEST-RESULTS.md 記錄

## v1.17.0
- 永恆覺醒增強：具名門檢常數 AWAKENING_LEVEL_SPARK/BLOOM/AWAKEN/ETERNAL + awakeningLevelName，增加 toJSON()/fromJSON() 序列化，README 新增 Self-growth API 篇例，GrowthSample/SelfAwakeningSnapshot type test

## v1.16.0
- 永恆覺醒・自我成長（函式機制，非遊戲內機制）：函式庫新增 SelfAwakeningMonitor（record / winRate / awakeningLevel / awakened / suggestConfig / diagnose），AWAKENING_LEVELS = [10, 50, 200, 1000]

## v1.15.0
- PR-B：敵方行動表擴充（attack / heal_self:N / buff_attack:N），精靈 `assessSituation` 新增 `enemyPhaseAhead` 並於 MAIN 提示 ENEMY 防禦

## v1.14.0
- 敵方回合制骨架（PR-A）：`enemyTurnEnabled` 開關（預設關閉），ENEMY 階段 + `enemyActions`，`PHASES_WITH_ENEMY`，Gate ID 序號延續

# OmniCard 更新日誌（遊戲部分）

## v1.13.0
- 難度預設 easy/normal/hard（`DIFFICULTY_PRESETS` + `difficulty` 選項）
- 關卡進階：`completeLevel()` 升級，敵方 HP/攻擊依 config 成長
- 自訂牌組：`new OmniCardGame({ deck: [...] })`
- 每日任務：`game.dailyQuests(daySeed)` 日期種子輪換
- 存檔/讀檔：`toJSON()` / `OmniCardGame.fromJSON()`

## v1.12.0
- 十大獨創元素（config-gated，預設關閉）：共鳴鏈、低語、場地脈動、羈絆組合、映象護盾、時間回溯、典範進化、聖域祝福、封終詛咒、預知之眼
- 移除下注（bet）機制

## v1.11.0
- 下注/風險機制（已於 v1.12.0 移除）

## v1.10.0
- 無頭 playtest 模擬（40 局 autoPlay）與調校報告 `design/PLAYTEST-RESULTS.md`
- 難度平衡：敵方 HP 30→42、攻擊 3→5（每 2 回合）

## v1.9.0
- 精靈情境覺察：`assessSituation()`（致命威脅/封終將達標/失衡危險/可斬殺等）
- `suggestBestPlay` 依情境調整權重；`autoPlayTurn` BATTLE 補刀

## v1.8.0
- 短局上限 `maxTurns`（預設 12，比 HP 判勝負）
- 保留法力 `bankedManaRatio` / `bankedManaCap`
- 成就徽章（首勝/封終 4 層/翻盤勝），每枚本局傷害 +1

## v1.7.0
- 敵方攻擊意圖預告 `enemyIntent`（StS-style）
- 出征階梯門檻：EXP-01 專家 / EXP-02 大師 / EXP-03 典範（最高階）

## v1.6.0
- 手牌上限 7 → 10
- 熟練度五級門檻改為 10/100/1000/10000/100000 出戰次數

## v1.5.0
- 出征系統（EXP-01/02/03，可重複挑戰領獎勵）

## v1.4.0
- 卡牌熟練度五級頭銜：新手/專家/楷模/大師/典範（依出戰次數晉級，效果 +1/級）

## v1.3.0
- 新稀有度「聖典」（DC03 十二原型全部升級，價目 2000 幣 / 30 碎片 / 權重 1）
- 普通基礎牌 BASIC-001~006（六色各一張）
- 所有數值引數集中 `config.ts`（`DEFAULT_GAME_CONFIG`，可區域性覆寫）

## v1.2.0
- DC03 補齊 OMNI-CANON 十二原型（DC03-011 API、DC03-012 Healing）

## v1.1.0
- 新手任務鏈（NEWBIE-001 送新手牌組）、通關送卡、`purchaseOmniCoins` 購買萬能幣
- 萬能卡牌精靈（零算力）：`spiritGuide` / `explainDeck` / `suggestBestPlay` / `autoPlayTurn`

## v1.0.0
- choice-gate library：Gate ID、選擇樹、驗證、cycle 偵測、git 相容 diff、GitHub報表
- OmniCard 引擎初版：回合/階段、法力、戰鬥、收藏/商店/合成
- 卡包 OMNI / DC01 / DC02
