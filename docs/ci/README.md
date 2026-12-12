# GitHub Actions 狀態

目前啟用的 workflow 位於 `.github/workflows/`：

- `ci.yml`：push、pull request 和手動執行時跑 lint、typecheck、test、build，不會發佈 npm。
- `publish.yml`：僅能在 `main` 手動執行；預設 `dry_run`，驗證打包但不會真的發佈。正式發佈前須先更新 `package.json` 版本。

正式發佈使用 npm Trusted Publishing（OIDC），不需要長效 npm token：

在 npm 的 `@junaikey/soul-archive` 設定 **Trusted Publisher**，綁定 GitHub repository `DingJun1028/OmniCard` 和 workflow `publish.yml`。Workflow 授予 `id-token: write`，使用 npm 11.5.1 及 OIDC provenance。

尚未完成 npm Trusted Publisher 綁定時，一般 CI 不受影響；手動正式發佈會因 npm 認證缺失而失敗。`docs/ci/ci.yml` 和 `docs/ci/publish.yml` 是 workflow 變更的參考副本，不是 GitHub Actions 的執行入口。

## CI 狀態補充

- PR #29 最新一次檢查（run 48977277753）中 lint、typecheck、test、build 均通過；目前沒有待修的 lint 問題。SonarCloud Code Analysis 檢查仍未通過。
- SonarCloud GitHub App 已由管理者從所有 repository 移除，因此 SonarCloud 分析目前在所有 repository 停用；PR #29 上既有的 SonarCloud 結果不會因此重新執行。
