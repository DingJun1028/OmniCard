# OmniCard 英文術語表（Glossary EN）v1

**版本**：v1.2
**日期**：2026-12-15
**適用範圍**：萬能卡牌 TCG 的英文牌面、介面、規則書與對外文件
**依據**：卡冊 53 條、13 類型、7 稀有度、12 元素、8 關鍵字、六式奧義、規則 v2.2.0、母牌 `OMNI-CORE-01`
**狀態標示**：✅＝已有程式枚舉或既有裁決依據；🆕＝本表新擬英文，待鼎竣確認後升為定版。

> 總原則：**JunAiKey 不譯**。專有名詞首次出現時中英並列，之後可用英文；程式枚舉值（code）永遠不改，顯示文字（display）才用本表的英文。

---

## 一、類型（13 種）

| 中文 | 英文顯示 | 程式枚舉 `type` | 備註 |
| --- | --- | --- | --- |
| 資源 | Resource | `resource` | 產生運算點或數據線 |
| 單位 | Unit | `unit` | 必有攻擊力與生命 |
| 法術 | Spell | `spell` | 瞬間／巫術合併於此；現行 schema 無 timing 欄位，以 `trigger` 與 `rulesText` 表達施放時機 |
| 神器 | Artifact | `artifact` | 裝備合併於此；現行 schema 無 subtype 欄位，以 `rulesText` 表達裝備屬性 |
| 結界 | Enchantment | `enchantment` | |
| JunAiKey | JunAiKey | `junaikey` | **不譯**；顯示固定 `JunAiKey` 大小寫，枚舉全小寫 |
| 地牌 | Land | `land` | |
| 代幣 | Token | `token` | |
| 事件卡 | Event | `event` | 共用事件牌庫用 |
| 問題狀況卡 | Problem Situation | `problem-situation` | 與問題解決卡成對 |
| 問題解決卡 | Problem Resolution | `problem-resolution` | 與問題狀況卡成對 |
| 陷阱 | Trap | `trap` | 蓋放、由對手行動觸發；無攻／防／忠誠度 |
| 環境 | Environment | `environment` | 常駐全場；場上同時最多 1 張；無攻／防／忠誠度 |

## 二、關鍵字（8 個）

| 中文 | 英文顯示 | 程式枚舉 `keywords` |
| --- | --- | --- |
| 速攻 | Dash | `dash` |
| 先攻 | First Strike | `first-strike` |
| 滯空 | Slipstream | `slipstream` |
| 貫穿 | Piercing | `piercing` |
| 帷幕 | Shroud | `shroud` |
| 嘲諷 | Taunt | `taunt` |
| 飛行 | Flying | `flying` |
| 敏捷 | Agile | `agile` |

- 關鍵字在牌面與規則文字中以英文顯示時採 Title Case（`First Strike`），程式與資料交換一律用枚舉值（`first-strike`）。
- 本表只定譯名，不定機制；關鍵字效果定義以規則書 v2.2.0 為準，英文規則書翻譯時不得自行增減效果。

## 三、元素（12 種）

| 中文 | 英文顯示 | 程式枚舉 `element` | 備註 |
| --- | --- | --- | --- |
| 火 | Fire | `fire` | |
| 水 | Water | `water` | |
| 土 | Earth | `earth` | |
| 風 | Wind | `wind` | |
| 雷 | Thunder | `thunder` | 不用 Lightning |
| 光 | Light | `light` | |
| 暗 | Dark | `dark` | 不用 Darkness／Shadow |
| 金 | Gold | `gold` | 元素；與框色 `golden`（金色框）是兩回事，不可混用 |
| 木 | Wood | `wood` | |
| 時 | Time | `time` | |
| 空 | Space | `space` | 不用 Void／Emptiness |
| 靈 | Spirit | `spirit` | 不用 Soul |

- 元素是玩法屬性；框色（`color`：colorless／white／blue／black／red／green／golden／prismatic）只管 UI，英文文件不得把框色寫成元素。

## 四、稀有度（7 級）

| 中文 | 英文顯示 | 程式枚舉 `rarity` | 顯示代號 | 收藏加權分 |
| --- | --- | --- | --- | ---: |
| 普通 | Common | `common` | C | 1 |
| 非普通 | Uncommon | `uncommon` | U | 2 |
| 稀有 | Rare | `rare` | R | 3 |
| 史詩 | Epic | `epic` | SR | 5 |
| 傳說 | Legendary | `legendary` | L | 8 |
| 神話 | Mythic | `mythic` | SSR；異畫版 UR | 12 |
| 宇宙 | Cosmic | `cosmic` | SEC | 20 |

- 顯示代號沿用既有對照（C／U／R／SR／L／SSR／UR／SEC）；`uncommon`=U、`legendary`=L 已於 2026-12-12 經鼎竣裁決**定版**，不得再另發明其他代號（如 UC）。
- UR 是 `mythic` 的異畫顯示，不是第八級稀有度；英文寫作 "Mythic (Alternate Art)"，不得寫成獨立稀有度名稱。
- 收藏加權分供收藏規格對照（見 `COLLECTION-REWARDS.md`），英文介面稱 Collection Points。

## 五、六式奧義

| 中文 | 英文顯示（定版） | 式別 ID | 費用 |
| --- | --- | --- | ---: |
| 一式・真見 | First Art: True Sight | `ART-1` | 5 |
| 二式・善緣 | Second Art: Benevolent Bond | `ART-2` | 6 |
| 三式・美詠 | Third Art: Hymn of Beauty | `ART-3` | 6 |
| 四式・信約 | Fourth Art: Covenant of Trust | `ART-4` | 7 |
| 五式・通達 | Fifth Art: Mastery of Connection | `ART-5` | 7 |
| 六式・終始歸一 | Sixth Art: Unity of Beginning and End | `ART-6` | 8 |

- 六式命名取五信「真、善、美、信、通」與終始歸一；英文譯名保留意象，首次出現須中英並列，例如 "First Art: True Sight（一式・真見）"。
- 「奧義」統譯 Secret Art（見核心術語）；六式合稱 Six Secret Arts。不得譯作 Ultimate／Ultimate Skill，以免與一般終結技混淆。
- 六式英文名已於 2026-12-12 經鼎竣裁決採用上表意譯**定版**，中文並列保留專名識別。

## 六、核心術語（50 條）

✅ 者為已有裁決或程式依據；🆕 者待鼎竣確認（核心術語表每列備註欄首字即狀態標記）。

| # | 中文 | 英文 | 狀態／備註 |
| ---: | --- | --- | --- |
| 1 | 萬能卡牌 | OmniCard | ✅ 品牌名，不拆譯、不加空格 |
| 2 | JunAiKey | JunAiKey | ✅ 不譯；大小寫固定 |
| 3 | 萬能元鑰核心 | Omni Master Key Core | 🆕 母牌名，編號 `OMNI-CORE-01` 不譯 |
| 4 | 母牌 | Master Card | 🆕 全參數示範卡的專稱 |
| 5 | 奉獻 | Devotion（名詞）／Devote（動詞） | ✅ 鼎竣裁決用字；**禁用 Sacrifice** |
| 6 | 奉獻換取神器 | Devotion: Claim an Artifact | 🆕 母牌 [-X] 異能的英文寫法 |
| 7 | 忠誠度 | Loyalty | 🆕 JunAiKey 卡專屬 |
| 8 | 忠誠度異能 | Loyalty Ability | 🆕 如 [+1]、[-X]、[-10] 異能 |
| 9 | 運算點 | Compute Points (CPU) | ✅ 主費用，欄位 `costCpu`；**禁用 Mana** |
| 10 | 數據線 | Data Threads | 🆕 第二資源，欄位 `costDataThreads`；恆用複數形 |
| 11 | 奧義 | Secret Art | 🆕 |
| 12 | 六式奧義 | Six Secret Arts | 🆕 |
| 13 | 獨立奧義牌庫 | Secret Art Deck | 🆕 每副限 1 張，不佔主牌庫 |
| 14 | 主牌庫 | Main Deck | 🆕 30 張 |
| 15 | 主堡 | Core Bastion | ✅ 2026-12-12 定版；生命 30 的攻擊目標（舊稱「主將」廢止，英文不用 Commander） |
| 16 | （已廢止）主將 | — | 舊稱，統一改「主堡」／Core Bastion，見使用規則 7 |
| 17 | 卡冊 | Card Codex | ✅ 53 條收藏清單 |
| 18 | 牌面 | Card Face | 🆕 22 參數的顯示層 |
| 19 | 規則文字 | Rules Text | ✅ 欄位 `rulesText` |
| 20 | 風味文字 | Flavor Text | ✅ 欄位 `flavorText` |
| 21 | 替代費用 | Alternative Cost | ✅ 欄位 `costAlt` |
| 22 | 觸發時機 | Trigger Timing | ✅ 欄位 `trigger` |
| 23 | 陣營 | Faction | ✅ 欄位 `faction` |
| 24 | 進場 | Enters Play（觸發值 `deploy`） | 🆕 |
| 25 | 封緘 | Seal | ✅ 2026-12-15 定版 Seal，全域寫回；程式內部代號 `embargo` 保留不影響顯示 |
| 26 | 檢索 | Search | 🆕 從牌庫找卡，如「檢索一張奧義卡」= Search for a Secret Art card |
| 27 | 抽牌 | Draw | 🆕 |
| 28 | 棄牌 | Discard | 🆕 |
| 29 | 棄牌區 | Discard Pile | 🆕 |
| 30 | 移出對局 | Remove from the Match | 🆕 奧義打出後結算並移出；不用 Exile |
| 31 | 消滅 | Destroy | 🆕 |
| 32 | 回復 | Restore | 🆕 生命回復用 Restore，不用 Heal |
| 33 | 陷阱區 | Trap Zone | 🆕 最多 2 張 |
| 34 | 環境區 | Environment Zone | 🆕 最多 1 張 |
| 35 | 起手手牌 | Starting Hand | 🆕 起手 5 張 |
| 36 | 構築 | Deckbuilding | 🆕 |
| 37 | 同名卡 | Same-Name Card | 🆕 構築限制用語 |
| 38 | 異圖 | Alternate Art | 🆕 不另計收藏張數 |
| 39 | 卡框 | Card Frame | 🆕 收藏獎勵外觀 |
| 40 | 稱號 | Title | 🆕 收藏獎勵 |
| 41 | 收藏進度 | Collection Progress | 🆕 |
| 42 | 已擁有 | Owned | ✅ 收藏狀態 |
| 43 | 已見過 | Seen | ✅ 收藏狀態；未見為 Unseen |
| 44 | 試玩限定 | Trial-Limited | 🆕 未入卡冊的競技場卡 |
| 45 | 攻擊力 | Attack (ATK) | ✅ 欄位 `atk`，0–7 |
| 46 | 防禦／生命 | Health (HP) | ✅ 欄位 `hp`，0–7；英文統一用 Health |
| 47 | 費用 | Cost | 🆕 |
| 48 | 結算 | Resolve | 🆕 效果結算 |
| 49 | 回合 | Turn | 🆕 |
| 50 | 階段 | Phase | 🆕 |

母牌規則文字英文範例（定版寫法）：

> [+1] Search for a Secret Art card. [-X] Devotion: Claim an Artifact. [-10] Omni Finale.
> （中文定版：「[+1] 檢索一張奧義卡；[-X] 奉獻換取神器；[-10] 萬能終結。」）

其中「萬能終結」英譯 Omni Finale 已於 2026-12-12 經鼎竣裁決**定版**。

---

## 七、使用規則

1. **JunAiKey 不譯**：任何語言版本都寫 `JunAiKey`，不得譯成音譯、意譯或加冠詞改寫；類型名、陣營名、品牌名皆同。舊名 Planeswalker／鵬洛客已廢止，英文文件出現即為錯誤。
2. **專有名詞保留中文對照**：六式奧義、母牌、卡名等專名首次出現時中英並列（英文在前、中文括號在後，或依版面反之），同一文件內之後可只用英文；卡名本身的英譯不在 v1 範圍，另冊處理。
3. **編號不譯**：`OMNI-CORE-01`、`DC01-001`、`ART-1` 等卡牌編號與式別 ID 原樣保留。
4. **枚舉與顯示分離**：程式、JSON、資料交換用枚舉值（`first-strike`、`junaikey`、`costCpu`）；牌面、介面、文件用顯示名（First Strike、JunAiKey、Compute Points）。兩者不得互串。
5. **大小寫**：類型、關鍵字、元素、稀有度、奧義名用 Title Case；品牌 `OmniCard`、`JunAiKey` 依其固定寫法，不全大寫、不加空格。
6. **禁用譯法**：
- 奉獻 ≠ Sacrifice（一律 Devotion／Devote）；
- 運算點 ≠ Mana（一律 Compute Points）；
- 空 ≠ Void、靈 ≠ Soul、雷 ≠ Lightning、暗 ≠ Shadow；
- 奧義 ≠ Ultimate Skill（一律 Secret Art）；
- 移出對局 ≠ Exile（一律 Remove from the Match）。
7. **主堡定版**（2026-12-12 裁決）：中文一律「主堡」、英文一律 Core Bastion；舊稱「主將」／Commander 廢止，規則書與競技場同步。
8. **數字與單位**：費用寫 "4 Compute Points"、數據線寫 "1 Data Thread"（單數時去掉 s，僅限自然語言句子；術語本身恆為 Data Threads）；忠誠度寫 "Loyalty 3"；攻防寫 "3/3" 並在首次出現註明 ATK/HP。
9. **新術語流程**：新卡／新機制出現本表沒有的術語時，先在本表登記中文、枚舉值與建議英文並標 🆕，經鼎竣確認後改為 ✅；不得在單張卡的英文文字裡臨時自創譯法。
10. **版本維護**：本表修訂須升版本號並在文末記錄變更；已定版譯名原則上不改，確需改名時全域同步牌面、介面、規則書與程式顯示層（枚舉值不動）。

## 八、條目統計與待裁決

| 分類 | 條目數 |
| --- | ---: |
| 類型 | 13 |
| 關鍵字 | 8 |
| 元素 | 12 |
| 稀有度 | 7 |
| 六式奧義 | 6 |
| 核心術語 | 50 |
| **合計** | **96** |

2026-12-12 已裁決（全數照建議定版）：六式奧義英文名與 Omni Finale、`uncommon`=U／`legendary`=L、「主堡」／Core Bastion 統一。

待鼎竣裁決：
1. 核心術語中條目（母牌 Master Card、回復 Restore 等；封緘 Seal 已於 2026-12-15 定版）是否全數升為定版。

## 九、變更紀錄

| 版本 | 日期 | 變更 |
| --- | --- | --- |
| v1.0 | 2026-12-12 | 初版：13 類型、8 關鍵字、12 元素、7 稀有度、六式奧義、50 核心術語，共 96 條 |
| v1.1 | 2026-12-12 | 命名定版：六式奧義英文、Omni Finale、U／L 代號、主堡／Core Bastion 統一（主將廢止） |
| v1.2 | 2026-12-15 | 封緘英文名定版 Seal（#54）；待裁決清單移除 Seal |
