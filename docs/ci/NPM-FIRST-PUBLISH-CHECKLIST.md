# npm OIDC 首發檢核（2026-12-15）

目標：`@junaikey/soul-archive` **3.0.4**，今晚（2026-12-15）綁定 Trusted Publisher，綁定後 2 天內完成第一次 OIDC 成功發布。維持 OIDC，不使用 `NPM_TOKEN`，不索取／保存任何 token。

## 結論先行：今晚綁定前有兩個前置缺口

2026-12-15 16:22 Asia/Taipei 實查 npm registry：

- `npm show @junaikey/soul-archive` → **E404，套件不存在**。
- `npm org ls junaikey` → **E404，scope/org 不存在**。

npm Trusted Publisher 只能在既有套件的 Settings 設定；套件與 scope 都不存在時，今晚無法直接綁定。順序必須改為：先建 org → bootstrap 建立套件紀錄 → 綁定 → 2 天內 OIDC 發布 3.0.4。bootstrap 用互動式 `npm login`＋2FA，不建立、不保存長效 token。

## 逐項驗證（證據：OmniCard main `788dee0`，2026-12-15 讀取）

| 項目 | 官方門檻 | 現況 | 判定 |
|---|---|---|---|
| npm CLI | ≥ 11.5.1 | workflow 發布步 `npm install -g npm@11.5.1`（本 PR 改 `npm@11`） | ✅ 通過（改版更穩） |
| Node | ≥ 22.14.0 | 實際 workflow `node-version: '22'`，未釘版、靠 runner 解析最新 22.x | ⚠️ 待修：本 PR 參考副本改 `'24'`，需同步實際 workflow |
| OIDC 權限 | `id-token: write` | 實際與參考副本皆有，另 `contents: read` | ✅ 通過 |
| Runner | GitHub-hosted | `runs-on: ubuntu-latest` | ✅ 通過 |
| Workflow 檔名 | `.github/workflows/publish.yml`，綁定只填 `publish.yml` | 實際檔存在 | ✅ 通過 |
| 觸發 | 手動可控 | `workflow_dispatch`，`dry_run` 預設 `true`，限 `main` | ✅ 通過 |
| repository.url | 須與 GitHub repo 精確相符 | `git+https://github.com/DingJun1028/OmniCard.git` | ✅ 相符 |
| publishConfig | scoped 公開需 public | `access: public`，發布步亦 `--access public --provenance` | ✅ 通過 |
| 版號 | 未發布版 | main 為 3.0.3；registry 無此套件 | ⚠️ 待修：本 PR bump **3.0.4**，待核准合併 |
| 版本檢查步 | 未發布套件不可誤殺 | 實際 workflow `npm show` 無 fallback，套件 404 時該步直接失敗；參考副本有 `\|\| echo "0.0.0"` | ❌ 待修：DingJun 網頁同步參考副本到實際 workflow |
| Dry run | 綁定前可驗打包 | `dry_run=true` 走 `npm publish --dry-run`，不需 OIDC；但會先卡在上述版本檢查步 | ⚠️ 同步後再跑 |
| Token | 不用長效 token | workflow 無 `NODE_AUTH_TOKEN`／`NPM_TOKEN` | ✅ 通過 |
| Allowed actions | 新設定預設只允許 `npm stage publish` | 綁定時須勾選允許直接 `npm publish` | ⚠️ 綁定時注意 |

官方依據：npm Docs「Trusted publishing for npm packages」（https://docs.npmjs.com/trusted-publishers/）— npm CLI ≥ 11.5.1、Node ≥ 22.14.0、GitHub-hosted runner、`id-token: write`、新設定須於 2 天內完成第一次成功發布，逾期失效須刪除重建；2026-09-03 後新設定預設 stage publish，直接發布須另行允許。

## 今晚順序（全部驗證在綁定之前）

1. **核准合併本 PR**（3.0.4 bump＋參考 workflow 修正＋本檢核）。未核准不合併。
2. **DingJun 網頁同步 workflow**：GitHub 網頁把 `docs/ci/publish.yml` 全文貼入 `.github/workflows/publish.yml`（App 無 workflows 權限，只能親手）。同步後核對：`node-version: '24'`、`package-manager-cache: false`、`npm@11`、版本檢查 fallback。
3. **Dry run**：Actions → Publish to npm (manual) → Run workflow，`dry_run` 勾選。確認 build/test 綠、打包內容為 dist/src/docs/LICENSE/README。Dry run 不發布、不需綁定。
4. **建 npm org**：npmjs.com 建立 `junaikey` org（公開套件免費方案），確認你的帳號有 publish 權限且 2FA 已啟用。scope 不存在時任何發布都會失敗。
5. **Bootstrap 套件紀錄（DingJun 親手，互動登入）**：本機暫存目錄放最小 `package.json`（name `@junaikey/soul-archive`、version `0.0.0`、public、license、repository）＋README 說明為 Trusted Publishing bootstrap；`npm login`＋2FA 後 `npm publish --access public --tag oidc-bootstrap`。用專用 dist-tag，placeholder 不成為 `latest`；不建立 token。發布前先 `npm pack --dry-run` 檢查內容。此步不可逆，執行前再確認一次。
6. **綁定 Trusted Publisher（今晚，DingJun 親手）**：npmjs.com → `@junaikey/soul-archive` → Settings → Trusted Publisher → GitHub Actions，填 Organization/user `DingJun1028`、Repository `OmniCard`、Workflow filename `publish.yml`、Environment 留空，並**勾選允許 `npm publish`**。記下綁定完成時間——2 天效期由此起算（今晚綁定 → 期限約 2026-12-17 晚間同時間，以實際綁定時刻＋48 小時為準）。
7. **第一次 OIDC 發布 3.0.4（綁定後 2 天內，建議當晚或隔日）**：Actions 同一 workflow，取消勾選 `dry_run` 執行。OIDC 認證＋provenance，無 token。逾期未成功發布，設定失效，須刪除重建並重新計時。
8. **驗證**：`npm show @junaikey/soul-archive version dist-tags` 應為 3.0.4／latest；npm 頁面 provenance 標示；Trusted Publisher 設定顯示已驗證。
9. **收尾**：Settings → Publishing access 選「Require two-factor authentication and disallow tokens」；更新 `docs/ci/NPM-OIDC-PUBLISH.md` 狀態為已綁定、workflow 一致。

## 待核准清單

- 本 PR 合併（版號 3.0.4＋參考 workflow＋檢核文件）。
- Bootstrap placeholder 發布（步驟 5，不可逆）。
- 正式 OIDC 發布 3.0.4（步驟 7）。
- 綁定與 workflow 同步由 DingJun 親手，不經 Muse 登入。
