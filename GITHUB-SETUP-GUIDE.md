# 🚀 GitHub 倉庫設定指南

本文檔指導你如何將 JunAiKey Soul Archive 發佈到 GitHub 並啟用 CI/CD。

---

## 📋 前置準備

1. **GitHub 帳號**: 確保你有 GitHub 帳號
2. **npm 帳號**: 用於發佈套件到 npm registry
3. **Node.js**: v18+ 已安裝

---

## 🔧 Step 1: 在 GitHub 建立新倉庫

### 選項 A: 建立公開倉庫 (推薦)

1. 前往 [GitHub](https://github.com/new)
2. 填寫以下資訊:
   - **Repository name**: `soul-archive`
   - **Description**: "JunAiKey Soul Archive - CRDT-powered offline-first architecture with 5T protocol compliance"
   - **Visibility**: Public (公開)
   - **Initialize with README**: ❌ (不要勾選，我們已有程式碼)

3. 點擊 **Create repository**

### 選項 B: 建立私人倉庫

步驟同上，但選擇 **Private** (私人)

---

## 🔧 Step 2: 推送程式碼到 GitHub

回到終端，執行以下指令：

```bash
cd /var/minis/shared/junaikey-soul-archive

# 添加遠端倉庫 (替換 YOUR_USERNAME 為你的 GitHub 使用者名稱)
git remote add origin https://github.com/YOUR_USERNAME/soul-archive.git

# 推送到 main 分支
git push -u origin main
```

### 驗證推送

前往你的 GitHub 倉庫頁面，應該能看到所有檔案：
- `src/` - 核心模組
- `tests/` - 測試腳本
- `docs/` - 文件
- `examples/` - 範例專案
- `.github/workflows/ci.yml` - CI/CD 設定

---

## 🔧 Step 3: 啟用 GitHub Actions

### 檢查 CI/CD 狀態

1. 前往倉庫的 **Actions** 分頁
2. 如果看到 "GitHub Actions is ready to go!"，表示已自動啟用
3. 第一次推送會自動觸發 CI 流程

### 預期結果

你應該看到 4 個工作依序執行：
1. ✅ **Lint** - BiomeJS 程式碼檢查 (~30 秒)
2. ✅ **Type Check** - TypeScript 型別驗證 (~20 秒)
3. ✅ **Test** - 執行測試套件 (~10 秒)
4. ✅ **Build** - 編譯 TypeScript (~40 秒)

全部通過後，你會看到綠色勾號 ✅

---

## 🔧 Step 4: 設定 npm 自動發佈

### 4.1 取得 npm Token

1. 登入 [npmjs.com](https://www.npmjs.com/)
2. 點選右上角頭像 → **Access Tokens**
3. 點擊 **Generate New Token**
4. 選擇 **Automation** 類型
5. 複製 token (格式: `npm_...`)

### 4.2 設定 GitHub Secret

1. 前往倉庫的 **Settings** → **Secrets and variables** → **Actions**
2. 點擊 **New repository secret**
3. 填寫:
   - **Name**: `NPM_TOKEN`
   - **Value**: 貼上你的 npm token
4. 點擊 **Add secret**

### 4.3 手動發佈 (第一次)

```bash
# 在本地終端執行
cd /var/minis/shared/junaikey-soul-archive

# 設定 npm token (暫時)
export NPM_TOKEN='your_npm_token_here'

# 登入 npm
npm login

# 發佈 (會自動執行 build + test)
npm run release
```

### 4.4 自動發佈 (後續版本)

設定完成後，每次推送 tag 會自動發佈：

```bash
# 推送新版本 tag
npm version patch  # 或 minor / major
git push --follow-tags

# GitHub Actions 會自動:
# 1. 執行 CI 檢查
# 2. 編譯 TypeScript
# 3. 發佈到 npm
```

---

## 🔧 Step 5: 設定保護分支 (可選但推薦)

### 保護 main 分支

1. 前往 **Settings** → **Branches**
2. 點擊 **Add branch protection rule**
3. 填寫:
   - **Branch name pattern**: `main`
   - ✅ **Require a pull request before merging**
   - ✅ **Require status checks to pass before merging**
     - 選擇: `lint`, `typecheck`, `test`, `build`
   - ✅ **Require branches to be up to date before merging**

4. 點擊 **Create**

這樣可以確保只有通過所有 CI 檢查的程式碼才能合併到 main 分支。

---

## 🔧 Step 6: 設定 Pages 網站 (可選)

如果你想用 GitHub Pages 託管文件網站：

### 6.1 建立 gh-pages 分支

```bash
# 在本地終端執行
cd /var/minis/shared/junaikey-soul-archive

# 建立 gh-pages 分支
git checkout --orphan gh-pages
git reset --hard

# 複製必要檔案
cp README.md ../temp-readme.md
git checkout main -- docs/
git checkout main -- examples/

# 提交
git add -A
git commit -m "📄 Initial Pages deployment"

# 推送
git push -u origin gh-pages
```

### 6.2 啟用 Pages

1. 前往 **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: gh-pages / root
4. 點擊 **Save**

等待幾分鐘後，你的網站會在:
```
https://YOUR_USERNAME.github.io/soul-archive/
```

---

## ✅ 驗證清單

完成所有設定後，檢查以下項目：

- [ ] GitHub 倉庫已建立且包含所有檔案
- [ ] GitHub Actions CI/CD 已啟用且通過所有檢查
- [ ] npm token 已設定為 Secret
- [ ] 成功發佈第一個版本到 npm
- [ ] main 分支已設定保護規則
- [ ] (可選) Pages 網站已上線

---

## 🔗 相關連結

- [GitHub Actions 文件](https://docs.github.com/en/actions)
- [npm 發佈指南](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)
- [BiomeJS 文件](https://biomejs.dev/)
- [TypeScript 手冊](https://www.typescriptlang.org/docs/)

---

## 🆘 常見問題

### Q: CI 失敗怎麼辦？

A: 點進失敗的工作查看詳細錯誤訊息，常見原因：
- Lint 失敗：執行 `pnpm lint:fix` 修復
- Type check 失敗：修正 TypeScript 型別錯誤
- Test 失敗：查看測試報告並修復 bug

### Q: npm 發佈失敗？

A: 檢查以下項目：
- NPM_TOKEN 是否正確設定
- package.json 中的 name 是否唯一
- 是否已執行 `npm login`

### Q: 如何跳過 CI 直接發佈？

A: 不建議，但如果緊急情況：
```bash
npm publish --no-git-checks
```

---

**JunAiKey Soul Archive v3.0.0**  
*CRDT-powered offline-first architecture with 5T protocol compliance*
