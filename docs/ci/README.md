# GitHub Actions 狀態

目前啟用的 workflow 位於 `.github/workflows/`：

- `ci.yml`：push、pull request 和手動執行時跑 lint、typecheck、test、build，不會發佈 npm。
- `publish.yml`：僅能在 `main` 手動執行；預設 `dry_run`，驗證打包但不會真的發佈。正式發佈前須先更新 `package.json` 版本。

正式發佈使用 npm Trusted Publishing（OIDC），不需要長效 npm token：

在 npm 的 `@junaikey/soul-archive` 設定 **Trusted Publisher**，綁定 GitHub repository `DingJun1028/OmniCard` 和 workflow `publish.yml`。Workflow 授予 `id-token: write`，使用 npm 11.5.1 及 OIDC provenance。

尚未完成 npm Trusted Publisher 綁定時，一般 CI 不受影響；手動正式發佈會因 npm 認證缺失而失敗。`docs/ci/ci.yml` 和 `docs/ci/publish.yml` 是 workflow 變更的參考副本，不是 GitHub Actions 的執行入口。

CI workflows 只執行上列 lint、typecheck、test、build 與手動 npm 發佈工作；不包含外部程式碼分析服務的 job、action 或 quality gate。

## CI 完整性盤點（2026-12-14，工程線）

### ci.yml 現況

- 觸發：push（main/develop）、PR（→main）、手動。四個 job：lint（`biome check src/`）、typecheck（`tsc --noEmit`）、test（`pnpm run test`）、build（needs 前三者）。pnpm 8 + Node 20 + `--frozen-lockfile`，actions 已升至 checkout/setup-node v7、pnpm/action-setup v6。
- PR 上另有外部檢查 GitGuardian、Gitar（非 workflow 內定義）。
- 缺口（依優先序）：
  1. test 過去全是 mock 對照實作，不 import src；PR #44 起 test script 先 build 並加入真測試（dist + sql.js）。`tests/test-arena.mjs` 仍未納入 test script（arena 由其他線負責，僅記錄）。
  2. lint 只涵蓋 `src/`，tests/ 與 docs/ 未 lint；biome warnings 不會讓 job 失敗（未加 `--error-on-warnings`）。warnings 清理完成後建議加上，避免回潮（需改 workflow，見下方提案）。
  3. `tsconfig.json` 為 `strict: false`、`noImplicitAny: false`，typecheck 強度有限；建議逐步開啟 strict（先 `strictNullChecks`），屬獨立 PR。
  4. 無 `concurrency` 取消重複 run、無最小權限 `permissions` 宣告、build job 的 `registry-url` 非必要（不 publish）。皆屬 workflow YAML 修改，見下方提案。
  5. 無 coverage 上傳與門檻；目前測試量小，優先序低。

### publish.yml 紅燈記錄（不假綠）

- 僅手動觸發、預設 `dry_run: true`，一般 CI 不受影響；正式發佈目前不可用，原因有二：
  1. npm Trusted Publisher 尚未綁定（需 DingJun 在 npmjs.com 設定，見上）。
  2. 版本檢查步驟 `npm show @junaikey/soul-archive version` 無 fallback：套件若從未發佈，`npm show` 以非零碼結束，該步驟直接失敗。`docs/ci/publish.yml` 參考副本已有 `|| echo "0.0.0"` 修正，但尚未同步進 `.github/workflows/publish.yml`。
- 在上述兩項完成前，publish 維持紅燈是正確狀態，不以跳過檢查或改 dry-run 假裝綠燈。

### docs/ci 參考副本與實際 workflow 的漂移

- `docs/ci/ci.yml` 比實際少一行 build job 的 `registry-url`。
- `docs/ci/publish.yml` 比實際多了說明註解與 `npm show` fallback 修正（即實際 workflow 落後於參考副本）。
- Muse GitHub App 無 workflows 權限（寫 `.github/workflows/` 會 403），無法直接同步。提案：DingJun 以 GitHub 網頁編輯器把 `docs/ci/publish.yml` 內容貼入 `.github/workflows/publish.yml`（或授予 App workflows 權限後由 Muse 處理）；同步後本節漂移清單應更新為「一致」。lint `--error-on-warnings`、concurrency、permissions 等 YAML 改善一併走同一路線，先寫入 docs/ci 參考副本再由 DingJun 貼上。
