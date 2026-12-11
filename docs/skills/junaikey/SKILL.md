---
name: junaikey
version: 1.1.0
description: 萬能元鑰（JunAiKey Master Key）。觸及 JunAiKey／JunAiKey-Dashboard 的任何任務，先旋開七道鎖：知識庫、最佳實踐、記憶庫、金鑰庫、成長、總司令台、萬能筆記；技能用畢以 learn.py 記帳、養熟練度、把驗證過的連續技融合成新技能。觸發詞：/junaikey、萬能元鑰、萬能鑰匙、進 JunAiKey、專案狀態、改版發佈、對話頁、代理、CI、技能紀錄、熟練度、技能融合、學習迴路。
---

# 萬能元鑰 · JunAiKey Master Key

進專案先開七鎖，再動手。專案根：`/var/minis/workspace/JunAiKey-Dashboard`
線上：`https://dingjun1028.github.io/JunAiKey-Dashboard/`（部署分支 `gh-pages`）

## 七鎖對映

| 鎖 | 來源 | 動作 |
|---|---|---|
| 知識庫 | `README.md`、`docs/ARCHITECTURE.md`、`docs/canon/`（正典 PDF＋雜湊索引）、`manifest.json` | 先讀地圖與分層，再改檔；引用正典先查版本與 SHA |
| 最佳實踐 | `release.sh` → `check.py` → 測試 → 鉤子 → push；改 class 先 `npm run build:css` | 一律照版本冪等流程，不跳步 |
| 記憶庫 | `memory_get` 關鍵字 `JunAiKey`；`GLOBAL.md` | 開場先召回近事，免重踩坑 |
| 金鑰庫 | 使用者瀏覽器 localStorage `config`；`tools/proxy.py` 轉發 | 永不讀寫、不回顯金鑰 |
| 成長 | 任務後 `memory_write`；技能用畢 `learn.py record`；結構性變更同步 docs/README | 教訓要留痕，熟練度要養 |
| 總司令台 | `index.html` 狀態面；CI／Pages／代理 | 開場跑 `/var/minis/skills/junaikey/scripts/status.sh` |
| 萬能筆記 | daily log 記過程；長期慣例才進 GLOBAL.md（需明示） | 筆記不寫金鑰 |

## 開鑰 60 秒
1. `cd` 專案，`git status`＋`git log -1`
2. 跑 `sh /var/minis/skills/junaikey/scripts/status.sh`：版本／CI／代理／工作區乾淨度
3. `memory_get` 最近 JunAiKey 事
4. 回一表給使用者，再問或直接動手

## 改版閉環
改檔 → `sh tools/release.sh`（冪等、出新 CACHE_VERSION）→ `python3 tools/check.py`（7 項）→ `node tools/test-chat.mjs`（假上游 E2E）→ commit → push（pre-push 鉤子再擋一次）→ 驗線上 `sw.js` 版本與兩頁 200 → `memory_write`。

## 金鑰庫鐵律
- 不 print／cat／env 金鑰；key 只存在使用者瀏覽器 `localStorage`
- 代理只綁 `127.0.0.1:8080`，轉發不落盤；死掉重起：`(nohup python3 tools/proxy.py >/dev/null 2>&1 &)`
- Pages 靜態站沒有同源代理，線上對話頁跨源必被 CORS 擋；不要引導使用者硬填端點直打

## 學習迴路（技能記帳 → 熟練 → 融合）
腳本 `scripts/learn.py`，狀態檔在 `~/.junaikey/`（可用 `JUNAIKEY_STATE_DIR` 換位置）。一律在技能目錄下跑 `python3 scripts/learn.py …`。

1. **記帳**：`record --skill junaikey --combo 'junaikey->skill-creator' --outcome success|partial|fail --note '一句話'`
   只在真的用過才記；失敗照記，不美化。
2. **熟練度**：`stats`（加 `--json` 給程式吃）。分級：未習 → 見習（<3）→ 熟練（≥3 且成功率 ≥0.6）→ 精通（≥10，≥0.75）→ 絕妙（≥20，≥0.85）。`partial` 不計成功。
3. **融合（手動）**：`fuse --skills junaikey,skill-creator --name my-combo --title '…' [--write]`
   預設只乾跑並印草稿路徑；`--write` 才落檔。步驟骨架取自各技能「七鎖／流程／Process」章，表頭與分隔線已濾掉。
4. **自動融合**：`auto --threshold 3 --min-rate 0.8 [--write --name x]`
   同一條 `A->B->C` 連續技累積達標才出草稿；草稿一律 `0.1.0`，確認內容後 `promote --name x` 才升 `1.0.0`。

鐵律：`fuse/auto` 的產出是**草稿**——steps 只是骨架，先讀再補細節，跑過一次真任務才 promote；不要把自動生成的 `description` 直接上架。

## 坑冊（踩過）
- iSH 背景：`nohup`＋redirect；「活著卻沒監聽」先 `pkill -f tools/proxy.py` 再起
- `/var/minis/workspace` 不認 chmod → 鉤子複製到 `/root/jk-hooks/`，`core.hooksPath` 指絕對路徑
- browser_use unattended 不能 click／type → 用 linkedom 腳本驗互動
- GitHub Actions 偶發 push 派送靜默 → 本地鉤子才是真防線；必要時手動 Run workflow
- 大檔分段寫，避免 offload stub；疑字元用 `ord()` 驗
- `learn.py` 曾漏 `main()` 入口，CLI 靜默 exit 0 → 改完必 `stats` 實跑；表格列要濾表頭與 `|---|` 分隔線
