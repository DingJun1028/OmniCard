# npm 發布：OIDC 手動發布（裁決 2026-12-15）

裁決：`@junaikey/soul-archive` 採 **npm Trusted Publishing（OIDC）＋手動觸發**，
不使用長效 `NPM_TOKEN`，不自動發布。Workflow YAML 已備妥於
[`docs/ci/publish.yml`](publish.yml)（純 OIDC、`id-token: write`、
`workflow_dispatch`、預設 `dry_run: true`、含版本未發布檢查與 provenance）。

## 待 DingJun 親手完成（依序）

1. **綁定 Trusted Publisher**：npmjs.com → `@junaikey/soul-archive` →
   Settings → Trusted Publisher → GitHub Actions，填：
   - Organization/user：`DingJun1028`
   - Repository：`OmniCard`
   - Workflow filename：`publish.yml`
   - Environment：留空（workflow 未使用 environment）
   - 若套件尚未首次發布、npm 無法預先綁定：先以一次性 granular token
     手動首發後立即撤銷，再回來綁定；之後一律 OIDC。
2. **同步實際 workflow**：Muse GitHub App 無 workflows 權限，無法寫
   `.github/workflows/`。請以 GitHub 網頁編輯器把 `docs/ci/publish.yml`
   全文貼入 `.github/workflows/publish.yml`（實際版目前落後參考副本，
   缺 `npm show ... || echo "0.0.0"` fallback，未發布套件會在版本檢查步失敗）。
3. **Bump 版本**：`package.json` version（目前 3.0.3）升版並合併進 `main`；
   版本與 npm 已發布版相同時 workflow 會主動失敗，不假綠。
4. **Dry run**：Actions → Publish to npm (manual) → Run workflow，
   `dry_run` 維持勾選，確認打包內容（dist/src/docs/LICENSE/README）。
5. **正式發布**：同一 workflow 取消勾選 `dry_run` 再跑；OIDC 認證＋
   `--provenance --access public`，免 token。
6. **驗證**：`npm show @junaikey/soul-archive version` 與 npm 頁面
   provenance 標示；成功後更新本檔與 `docs/ci/README.md` 漂移清單為「一致」。

## 誠實狀態

- Trusted Publisher 綁定：未完成（需 DingJun 登入 npmjs.com）。
- `.github/workflows/publish.yml` 與參考副本漂移：未同步（需網頁貼上）。
- 上述完成前正式發布會失敗，屬正確紅燈；一般 CI 不受影響。
