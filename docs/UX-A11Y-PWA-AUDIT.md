# 體驗盤點：RWD／無障礙／效能／SEO·OG／PWA／文件一致性

**日期**：2026-12-14
**範圍**：入口頁 `index.html`、競技場 v2.2.0（`arena/index.html` 與 `arena/omnicard-arena-v2.2.0.html`，兩檔內容同步）、README 與 `docs/` 現行文件。
**原則**：不動遊戲邏輯與 CRDT；圖片只等比例縮放／裁切，不變形。

## 1. RWD／無障礙

盤點前已具備：`viewport-fit=cover`、820px／560px 斷點、深色模式、`prefers-reduced-motion`（競技場）、
分頁 `tablist/tab/tabpanel` 與 `aria-selected`、卡牌 `role="button"`＋Enter／空白鍵操作、
`aria-live` 對戰紀錄與收藏摘要、卡圖 `alt="卡名 卡圖"`、原生 `<dialog>`。

本批小修：

| 項目 | 修正 |
|---|---|
| 鍵盤焦點 | 全域 `:focus-visible` 3px 外框（原本僅分頁與 `.btn`）；入口頁同步補上 |
| 觸控目標 | 按鈕／chip／select／input 最小高度 36px → 44px |
| 對比 | `--emerald` 淺色 `#059669`（白字 3.77:1）→ `#047857`（5.48:1）；深色補 `#34d399`（深底 8.7:1）；卡面陣營標籤底色不透明度 .35 → .62 |
| 分頁鍵盤 | 新增 ←／→／Home／End 切換；分頁補 `id`＋`aria-controls`，面板補 `aria-labelledby` |
| 跳轉連結 | 競技場新增 skip link 至 `#main` |
| 即時訊息 | 勝負 banner 補 `role="status"`＋`aria-live="polite"` |
| 入口頁 | 語言鈕／分享鈕最小高度 44px；補 `prefers-reduced-motion` |

未做（待後續）：卡牌費用圓標白字壓在各元素色上，對比逐色未全數達 4.5:1（大字粗體，屬次要）；
對戰紀錄 `aria-live` 會朗讀新增段落，長局可能冗長，待試玩回饋再調。

## 2. 效能

| 檔案 | 原始大小 | gzip 約 |
|---|---|---|
| `index.html`（入口） | 13,319 B | 5.2 KB |
| 競技場 v2.2.0 單檔 | 151,373 B | 44.1 KB |
| OG 圖 `assets/cards/omni-core-01-master.webp` | 930,330 B（1248×1744） | — |

- 競技場零外部依賴、無外部請求；單檔 44 KB gzip 在 4G 下約 0.1 秒級，維持現況即可。
- 卡圖（webp，單張約 0.5–1 MB）原本圖鑑渲染即全載入；本批加 `loading="lazy"`＋`decoding="async"`，
  只載入可視範圍。後續可另做等比例縮圖版（不變形）供圖鑑用，原圖留作母牌展示。
- OG 圖 930 KB 偏重，社群抓取仍可接受；後續可等比例縮至寬 1200 以內另存分享版。

## 3. SEO／OG

- 入口頁：原已有 description、canonical、OG、Twitter Card；本批移除重複的 `twitter:card`，
  補 `og:image:type/width/height`、`og:locale`、`theme-color`、favicon、manifest。
- 競技場頁：原本只有 title（直接分享競技場連結無預覽卡）；本批補 description、canonical
  （指向 v2.2.0 正式檔，`arena/index.html` 同步）、OG／Twitter、`theme-color`、favicon、manifest，
  title 補英文名與版本。
- `package.json` homepage 已指向 Pages，無需改。

## 4. PWA／offline（小步實作）

- 新增 `manifest.webmanifest`（standalone、zh-Hant、theme/background `#0d1220`）與
  `assets/icon.svg`（向量圖示，任意尺寸不變形；另列母牌 webp 為圖示來源）。
- 新增 `sw.js`：預快取入口＋競技場＋manifest＋icon；導覽 network-first（有網拿最新版、離線用快取），
  其他同源 GET stale-while-revalidate；快取版本字串 `omnicard-v2.2.0-ux1`，改版須遞增。
- 入口與競技場皆註冊（僅 http/https，`file://` 本地開啟不受影響，維持單檔離線可玩）。
- 已知限制：iOS Safari 對 SVG manifest 圖示支援有限，安裝圖示可能退回截圖；
  後續可補 192／512 PNG 圖示（等比例輸出）。卡圖未預快取（體積大），離線時圖鑑卡圖可能缺圖，
  文字牌面仍完整可玩。

## 5. 文件一致性核對

現行正典：68 卡池（圖鑑 53＋試玩限定 15）、主堡（非主將）、奉獻（非犧牲，萬用元鑰核心語境）、
JunAiKey（非 Planeswalker／鵬洛客／Jun.AI.Key）。

本批修正（現行文字）：

- README：競技場版本 v2.1.1 → v2.2.0（68 卡＋收藏冊）共 4 處；文件索引補 v2.2.0 現行版與本盤點，
  v1.3 卡池 63 → 68、v2.1.1「現行版」→「歷史版，21 卡」；規則全書與融合版 docx「待補」→已入庫；
  已知事項「PR #25 未合併」「收藏獎勵待確認」更新為已合併／已定版實作。
- `docs/PLAYTEST.md`：入口競技場 v1.3 → v2.2.0。
- `docs/ANNOUNCEMENT-2026-12-11.md`：歷史原文保留，文首補註記（主將已廢止改主堡、PR #25 已合併）。

歷史／廢止說明保留（不改寫，僅在此登記）：

- `docs/GLOSSARY-EN.md`、`docs/CARD-AUTHORING-RULES.md`、`docs/CARD-FACE-SPEC-v2.md`、
  `docs/VIBE-MIGRATION.md`、README 類型表：舊名 Planeswalker／鵬洛客／主將皆為「已廢止」對照說明，保留。
- `arena/CHANGELOG-v2.1.1.md`、`docs/PROGRESS-2026-12-13.md`、`docs/ASSETS.md`：
  「犧牲」皆為「改奉獻」的變更紀錄或被取代版本說明，保留；現行卡面文字已用「奉獻」。
- `arena/omnicard-arena-v1.2.html`（歷史版單檔）：內含「主將」5 處，為當時版本原文，保留不改；
  現行 v2.2.0 與入口頁「主將／Planeswalker／鵬洛客／犧牲」殘留 0。
- `docs/notes/drive-cleanup-2026-12-11.md`：「Jun.Ai.Key 3.0 架構分析」為 Drive 既有檔名紀錄，保留原名。
- `docs/CARD-CODEX.md`：PLANESWALKER 為 C 系舊類型定義的譜系紀錄，保留。

## 6. 驗證方式

- 靜態回讀：兩份競技場檔內容一致；head meta、skip link、tab aria、lazy img、SW 註冊字串齊備。
- `manifest.webmanifest` 為合法 JSON；`sw.js` 語法檢查通過。
- CI：見 PR checks（本批未動 `src/` 與遊戲邏輯）。
