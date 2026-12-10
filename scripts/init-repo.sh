#!/bin/bash
# 🔮 JunAiKey Soul Archive - GitHub 倉庫初始化腳本
set -e

echo "═══════════════════════════════════════════"
echo "🚀 JunAiKey Soul Archive - GitHub 初始化"
echo "═══════════════════════════════════════════"
echo ""

# 檢查是否已在 Git 倉庫中
if [ -d ".git" ]; then
  echo "⚠️  已經是 Git 倉庫，跳過初始化"
else
  echo "📦 初始化 Git 倉庫..."
  git init
  git branch -M main
  echo "  ✅ Git 倉庫已初始化"
fi

echo ""
echo "📝 添加所有檔案..."
git add -A
git status --short | head -10

echo ""
echo "💾 提交初始版本..."
git commit -m "🔮 Initial commit: JunAiKey Soul Archive v3.0.0

- Soul Entity with TypeBox AOT validation
- CRDT Engine with vector clocks and field-level merge
- SQLite WASM storage with offline-first architecture
- 5T Protocol compliance (Traceable/Transparent/Trackable/Tangible/Trustworthy)
- OmniTag tagging system
- BiomeJS linting (98 rules)
- GitHub Actions CI/CD
- Next.js integration examples
- Temporal.io distributed workflows
- npm publish-ready package

Total: 29 files, ~3,209 lines of code"

echo ""
echo "✅ 初始提交完成！"
echo ""
echo "📋 下一步:"
echo "  1. 在 GitHub 建立新倉庫 (例如：junaikey/soul-archive)"
echo "  2. 執行以下指令:"
echo ""
echo "     git remote add origin https://github.com/YOUR_USERNAME/soul-archive.git"
echo "     git push -u origin main"
echo ""
echo "  3. 到 GitHub Actions 啟用 CI/CD"
echo "  4. 設定 NPM_TOKEN Secret 用於自動發佈"
