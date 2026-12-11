# 萬能卡牌資產索引（ASSETS）

本檔列出收進 `DingJun1028/OmniCard`（分支 `feat/omni-card-face-v2`）的本地資產在倉庫裡的位置。

## 已收錄

| 倉庫路徑 | 說明 |
|---|---|
| `docs/notes/drive-cleanup-2026-12-11.md` | 2026-12-11 的 Google Drive 清理候選清單（重複檔名、未命名文件、空資料夾），與卡牌無關，僅作備查 |
| `docs/skills/junaikey/SKILL.md` | 萬能元鑰 JunAiKey Master Key 技能 v1.1.0（七鎖、開鑰 60 秒、改版閉環、學習迴路），原樣收錄 |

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
| `docs/omnicard-rulebook.docx` | 萬能卡牌規則全書（編寫規則、卡冊、遊戲規則、遊戲模式合併版，v2.1.0） |
| `docs/archive/ji-xu-rong-he-guan-tong-ban.docx` | 「繼續」融合貫通版：48 份 2025-08「繼續」文件的融合版，23 章、附索引與來源對照 |

## 備註：二進位檔為何待補

GitHub 連接器的 `push_files` 與 `create_or_update_file` 只接受 UTF-8 文字內容；實測把 base64 字串當內容傳入，存入的檔案是 base64 文字本身，不是解碼後的二進位（探針檔案已驗證並刪除）。因此 webp／jpg／docx 需改用 GitHub 網頁上傳，或本地 `git clone` 後 push。
