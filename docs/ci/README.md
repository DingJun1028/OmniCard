# GitHub Actions 狀態

目前啟用的 workflow 位於 `.github/workflows/`：

- `ci.yml`：push、pull request 和手動執行時跑 lint、typecheck、test、build，不會發佈 npm。
- `publish.yml`：僅能在 `main` 手動執行；預設 `dry_run`，驗證打包但不會真的發佈。正式發佈前須先更新 `package.json` 版本。

正式發佈需擇一設定認證：

1. 在 npm 的 `@junaikey/soul-archive` 設定 **Trusted Publisher**，綁定 GitHub repository `DingJun1028/OmniCard` 和 workflow `publish.yml`。Workflow 使用 npm 11.5.1 及 OIDC provenance。
2. 或建立限 `@junaikey` scope 的 granular access token，授予 Read and write，並存入 repository Actions secret `NPM_TOKEN`。

沒有設定認證時，一般 CI 不受影響；手動正式發佈會因 npm 認證缺失而失敗。`docs/ci/ci.yml` 和 `docs/ci/publish.yml` 是 workflow 變更的參考副本，不是 GitHub Actions 的執行入口。

## 其他待處理項目

- SonarCloud 專案尚未綁定（404）；需在 SonarCloud 建立並綁定專案，或移除其 GitHub App。
- PR #29 的 lint 問題屬於該分支新增的卡牌檔案，應在 PR 分支修正。
