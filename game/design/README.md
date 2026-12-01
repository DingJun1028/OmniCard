# OmniCard 設計資料（game/design）

本目錄收錄 OmniCard（萬能卡牌）的世界觀與卡牌設計原始文件，作為 `game/` 遊戲邏輯的設計依據。

## 檔案清單

| 檔案 | 內容 |
|---|---|
| `AIOS-系統終極融合矩陣-MECE協同總表-v5.0.pdf` | AIOS 系統架構總表：5 大 AI 行為核心 × 12 個 MECE 萬能元件，定義「元件即代理」哲學 |
| `12大萬能-OMNI-CANON.pdf` | OMNI-CANON 聖典：12 大萬能架構（OmniBase/Memory/Time/Component/Tag/Evidence/Agent/API/Bus/Gateway/Healing/Evolution）、分身（Clone）治理契約與 3+1 校驗協定 |
| `荷米斯角色與風格解析-gemini-01.txt` | 荷米斯（Hermes）角色與風格解析：覺醒神格【界域超越者】卡牌設計、三神體系平衡模型 |
| `荷米斯角色與風格解析-gemini-02.txt` | 荷米斯四重形態異畫、首波卡池 DC01 圖鑑（荷米斯/雅典娜/阿波羅/阿瑞斯/黑帝斯…）、對戰規則手冊 Ver 1.0、數值與勝率矩陣 |

## 設計摘要（摘自上述文件）

- **世界觀**：賽博古典風「維度信使」TCG，主題主將【迅捷神使·荷米斯】，陣營 Order_Celestial vs 暗網
- **勝利條件**：對手主將 30 HP 歸零；牌庫枯竭判負；4+ 張手牌同時【封緘】觸發「通訊中斷」直接勝出
- **回合結構**：階段一抽牌 →階段二召喚/行動 →階段三交火 →階段四調度（對應程式 `PHASES = DRAW → MAIN → BATTLE → END`，見 `game/src/timeline.ts`）
- **關鍵字**：速攻、先攻、封緘 X、貫穿、帷幕、回手、滯空
- **首波卡池 DC01**：DC01-001 迅捷神使·荷米斯（3費 3/3，速攻+先攻，進場「機密扣押」封緘+2費）、DC01-002 雅典娜（5費 2/8）、DC01-003 阿波羅（4費 4/2）、DC01-004 阿瑞斯（5費 5/4）、DC01-005 黑帝斯（6費 4/7），以及覺醒形態【界域超越者·荷米斯】（5費 4/4）
- **程式化卡表**：`game/src/design-cards.ts` 把 DC01 卡池寫成 `OmniCardDef`，可用現有 engine 直接 playCard 驗證

設計文件只放在本 repo，不進發布套件（`package.json` 的 `files` 只含 `dist`）。
