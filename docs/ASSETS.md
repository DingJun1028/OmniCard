# 萬能卡牌資產索引（ASSETS）

本檔列出收進 `DingJun1028/OmniCard`（分支 `feat/omni-card-face-v2`）的本地資產在倉庫裡的位置。

## 已收錄

| 倉庫路徑 | 說明 |
|---|---|
| `docs/notes/drive-cleanup-2026-12-11.md` | 2026-12-11 的 Google Drive 清理候選清單（重複檔名、未命名文件、空資料夾），與卡牌無關，僅作備查 |
| `docs/skills/junaikey/SKILL.md` | 萬能元鑰 JunAiKey Master Key 技能 v1.1.0（七鎖、開鑰 60 秒、改版閉環、學習迴路），原樣收錄 |
| `arena/omnicard-arena-v1.1.html` | 萬能卡牌競技場 v1.1 修補版（單檔、零外部依賴、可離線）：核心卡三式忠誠度異能、AI 規則對等、封緘改費用 +2、疲勞致死判負、貫穿以當前生命計、新對局競態、30 張整副牌庫；母牌圖參照 `../assets/cards/omni-core-01-master.webp`（待卡圖上傳完成後生效）。原 Space 單檔未動，另存為 v1.1。 |
| `arena/omnicard-arena-v1.2.html` | 萬能卡牌競技場 v1.2（單檔、零外部依賴、可離線）：規則全書 v2.2.0 對齊版 — 主堡 30、起手 5 張、牌庫抽空即敗、JunAiKey 不可被攻擊、六式奧義獨立牌庫（每副 1 張、不佔主牌庫）、陷阱區最多 2 張／環境最多 1 張、DC01-002～010 換卡冊版、DC01-021/022/031/032/041/051 與 Herald 5 張進場、DC01-011～020 保留為試玩限定；linkedom 驗證 72 項全數通過、完整對局可分勝負。原 v1.1 不動，另存為 v1.2。 |
| `docs/ANNOUNCEMENT-2026-12-11.md` | 代理公告（2026-12-11）：本次 7 項對齊裁決摘要、競技場 v1.2 與規則全書 v2.2.0 的位置、尚未處理事項。 |

## 待補：卡圖（`assets/cards/`）

以下卡圖已在本機備妥，因連接器限制尚未入庫（見下方備註），預定檔名如下：

| 預定倉庫路徑 | 說明 |
|---|---|
| `assets/cards/hermes-dawn-messenger.webp` | 荷米斯・晨曦信使（卡框版） |
| `assets/cards/hermes-crimson-sword.webp` | 荷米斯・緋紅之劍 |
| `assets/cards/apollo-dawn-archer.webp` | 阿波羅・晨光神射 |
| `assets/cards/athena-shield-of-wisdom.webp` | 雅典娜・智慧之盾 |
| `assets/cards/hermes-dual-messenger.webp` | 荷米斯・雙面信使 |
| `assets/cards/omni-core-01-master.webp` | 萬用元鑰核心（母牌・奉獻版，最終版） |
| `assets/cards/hermes-female-original.webp` | 女性荷米斯原圖（無卡框版） |

不收錄：母牌第一版 webp 與中間的「犧牲」修正 PNG，均為已被取代的版本。

## 待補：風格原稿（`assets/source-art/`）

8 張原始上傳圖，卡圖的風格原稿，預定檔名如下：

| 預定倉庫路徑 | 說明 | 原始檔名開頭 |
|---|---|---|
| `assets/source-art/source-01-crimson-swordsman.jpg` | 圖 1 紅黑髮劍士（戰鬥站姿） | FBCFD305 |
| `assets/source-art/source-02-silver-angel.jpg` | 圖 2 銀髮天使覺醒（漂浮） | CB9A7FB7 |
| `assets/source-art/source-03-blond-archer.jpg` | 圖 3 金髮弓手（拉弓） | 061C71D2 |
| `assets/source-art/source-04-shield-maiden.jpg` | 圖 4 棕髮女戰士（矛與貓頭鷹盾） | C675BB77 |
| `assets/source-art/source-05-dual-poses.jpg` | 圖 5 雙姿態角色表 | 756EA9F1 |
| `assets/source-art/source-06-dream-portrait.jpg` | 圖 6 夢境多重曝光特寫 | D23D9BE9 |
| `assets/source-art/source-07-triple-action.jpg` | 圖 7 三連動態姿態 | 41DE5243 |
| `assets/source-art/source-08-three-view-sheet.jpg` | 圖 8 三視圖角色設定表 | 420DE3E1 |

## 待補：文件（二進位）

| 預定倉庫路徑 | 說明 |
|---|---|
| `docs/omnicard-rulebook.docx` | 萬能卡牌規則全書（編寫規則、卡冊、遊戲規則、遊戲模式合併版，v2.2.0） |
| `docs/archive/ji-xu-rong-he-guan-tong-ban.docx` | 「繼續」融合貫通版：48 份 2025-08「繼續」文件的融合版，23 章、附索引與來源對照 |

## 備註：競技場卡池與卡冊的差異

競技場 v1.2 內建 32 張卡（母牌 OMNI-CORE-01＋DC01-001～020＋DC01-021/022/031/032/041/051＋Herald 5 張），已與卡冊 37 條（`docs/CARD-CODEX.md` v2.2.0）對齊；v1.2 未擅自刪卡，對齊結果如下（裁決見 `docs/GAME-RULES.md` 第十二節與 `docs/ANNOUNCEMENT-2026-12-11.md`）：

- **共通 11 張**：OMNI-CORE-01（同卡，規則文字與卡冊一致）；DC01-001 迅捷神使·荷米斯（同名同體質 3/3、費用 3、速攻＋先攻；規則文字略有出入，效果同為封緘＋費用 +2）；DC01-002～010 已全數換為卡冊版本（雅典娜 2/6、阿波羅 3/2、阿瑞斯 5/4、黑帝斯 4/7、波賽頓 4/6、赫斯提亞 1/7、水星引航員 1/1、信差學徒 2/2、覺醒荷米斯 4/4）。
- **競技場獨有 10 張（DC01-011～020），標為「試玩限定」**：在卡冊中尚無對應正式卡（卡冊該區間只有編號），待正式設計後以正式卡取代，不擅自刪卡。
- **卡冊獨有 15 張（下一版進場）**：JunAiKey 舊牌套 15 張（測試卡、10 事件、2 問題、2 解決），列為下一版；DC01-021/022/031/032/041/051（6 張）與 Herald 信使牌套 5 張已於 v1.2 進場。
- **規則差異已全數對齊（v2.2.0）**：主堡 30、起手 5 張（先手首回合不抽、後手抽 1）、牌庫抽空即敗、JunAiKey 不可被指定為攻擊目標、六式奧義獨立牌庫（每副 1 張、不佔主牌庫）、陷阱區最多 2 張／環境最多 1 張。v1.1 的試玩簡化（主堡 20、起手 4、疲勞扣血、JunAiKey 可被攻擊、無奧義／陷阱／環境）已廢止，見 v1.1 檔案保留備查。

## 備註：二進位檔為何待補

GitHub 連接器的 `push_files` 與 `create_or_update_file` 只接受 UTF-8 文字內容；實測把 base64 字串當內容傳入，存入的檔案是 base64 文字本身，不是解碼後的二進位（探針檔案已驗證並刪除）。因此 webp／jpg／docx 需改用 GitHub 網頁上傳，或本地 `git clone` 後 push。
