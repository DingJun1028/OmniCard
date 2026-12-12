# CI 修復提案（需網頁貼上）

GitHub App 無 workflows 權限（寫入 `.github/workflows/` 回 403），
故本目錄放提案檔，請 DingJun 在 GitHub 網頁把內容貼到對應路徑：

- `docs/ci/ci.yml` → `.github/workflows/ci.yml`
  變更：Build job 移除自動 Publish to npm（main push 不再因 NPM_TOKEN/scope 未就緒常紅），
  lint/typecheck/test/build 照常。
- `docs/ci/publish.yml` → `.github/workflows/publish.yml`
  變更：改手動觸發（workflow_dispatch，含 dry_run）、pnpm + frozen-lockfile、
  版本已發佈先擋下、認證 OIDC Trusted Publishing 或 NPM_TOKEN 二擇一。

## 待 DingJun（金鑰/授權，無法在 repo 內修）
1. npm Trusted Publishing：在 npmjs.com 的 @junaikey/soul-archive Settings →
   Trusted Publisher 綁定 DingJun1028/OmniCard + publish.yml；或建立限 @junaikey scope
   Read and write 的 granular token 存入 repo Secrets `NPM_TOKEN`。
2. SonarCloud：專案未綁定（404），需在 SonarCloud 建專案綁 repo，或移除 GitHub App；
   非 Actions 內可修。
3. 貼上上述兩個 workflow 檔（或給 GitHub App workflows 權限後由 Muse 推）。

## 根因盤點（2026-12-12，main 550b5da）
- Build & Publish 失敗：ci.yml 在 main push 自動 `pnpm publish`，NPM_TOKEN/scope 未就緒。
- publish.yml 舊版用 `npm ci`，但 package-lock.json 與 package.json 不同步
  （缺 @temporalio/activity、@temporalio/worker、@temporalio/workflow），npm ci 會失敗；
  本 PR 移除過期 package-lock.json，統一 pnpm-lock.yaml（與 CI 一致）。
- package.json scripts lint/typecheck/test/build 皆存在，無呼叫不存在 script。
- 測試/src 無 Windows 專用路徑；repo 無 Continue agent 引用。
- PR #29 Lint 失敗：新增 src/cards/sets/dc21.ts–dc25.ts，lint 為 `biome check src/`；
  需在該分支跑 `pnpm lint:fix` 後回讀 diff 再推（不在本 PR 範圍，避免與 #29 衝突）。
