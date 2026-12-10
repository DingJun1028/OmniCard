#!/bin/bash
# 🔮 JunAiKey Soul Archive - 快速設定腳本
# 用途：一次性設定 GitHub 遠端與 npm 登入

set -e

echo "═══════════════════════════════════════════════════════"
echo "🚀 JunAiKey Soul Archive - 快速設定精靈"
echo "═══════════════════════════════════════════════════════"
echo ""

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: 檢查 Git
echo "📋 Step 1: 檢查 Git 配置..."
if ! command -v git &> /dev/null; then
  echo -e "${RED}❌ Git 未安裝，請先安裝 Git${NC}"
  exit 1
fi

git config user.name &> /dev/null || {
  echo "⚠️  Git user.name 未設定"
  read -p "輸入你的 Git 使用者名稱：" git_name
  git config user.name "$git_name"
}

git config user.email &> /dev/null || {
  echo "⚠️  Git user.email 未設定"
  read -p "輸入你的 Git email：" git_email
  git config user.email "$git_email"
}

echo -e "${GREEN}✅ Git 配置完成${NC}"
echo ""

# Step 2: 設定 GitHub 遠端
echo "📋 Step 2: 設定 GitHub 遠端倉庫..."
if git remote -v | grep origin > /dev/null 2>&1; then
  echo "ℹ️  遠端倉庫已存在:"
  git remote -v | grep origin
  read -p "是否要變更？(y/n) " change_remote
  if [ "$change_remote" != "y" ]; then
    echo "✅ 使用現有遠端倉庫"
  else
    git remote remove origin
  fi
fi

if ! git remote -v | grep origin > /dev/null 2>&1; then
  echo ""
  echo "請輸入你的 GitHub 使用者名稱:"
  read -p "GitHub username: " github_user
  REPO_URL="https://github.com/${github_user}/soul-archive.git"
  
  echo ""
  echo "設定遠端倉庫：$REPO_URL"
  git remote add origin "$REPO_URL"
  echo -e "${GREEN}✅ 遠端倉庫已設定${NC}"
fi
echo ""

# Step 3: 檢查 npm
echo "📋 Step 3: 檢查 npm 登入狀態..."
if command -v npm &> /dev/null; then
  if npm whoami &> /dev/null; then
    echo -e "${GREEN}✅ 已登入 npm: $(npm whoami)${NC}"
  else
    echo "⚠️  尚未登入 npm"
    echo ""
    echo "請執行以下指令登入 npm:"
    echo "  npm login"
    echo ""
    read -p "是否現在登入？(y/n) " do_npm_login
    if [ "$do_npm_login" = "y" ]; then
      npm login
    fi
  fi
else
  echo -e "${YELLOW}⚠️  npm 未安裝，跳過 npm 設定${NC}"
fi
echo ""

# Step 4: 推送至 GitHub
echo "📋 Step 4: 推送至 GitHub..."
read -p "是否現在推送到 GitHub？(y/n) " do_push
if [ "$do_push" = "y" ]; then
  echo "🚀 執行 git push -u origin main..."
  git push -u origin main
  
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ 推送成功！${NC}"
    echo ""
    echo "📍 你的倉庫位於：https://github.com/${github_user}/soul-archive"
  else
    echo -e "${RED}❌ 推送失敗${NC}"
    echo "可能原因:"
    echo "  1. 倉庫尚未在 GitHub 建立"
    echo "  2. 認證問題（需設定 SSH key 或 Personal Access Token）"
    echo ""
    echo "解決方案:"
    echo "  1. 前往 https://github.com/new 建立倉庫"
    echo "  2. 或使用 SSH URL: git remote set-url origin git@github.com:USER/soul-archive.git"
  fi
else
  echo "ℹ️  跳過推送，可稍後手動執行：git push -u origin main"
fi
echo ""

# Step 5: 發佈到 npm
echo "📋 Step 5: 發佈到 npm..."
if npm whoami &> /dev/null 2>&1; then
  read -p "是否現在發佈到 npm？(y/n) " do_publish
  if [ "$do_publish" = "y" ]; then
    echo "🚀 執行 npm run release..."
    npm run release
    
    if [ $? -eq 0 ]; then
      echo -e "${GREEN}✅ 發佈成功！${NC}"
      echo "📦 套件頁面：https://www.npmjs.com/package/@junaikey/soul-archive"
    else
      echo -e "${RED}❌ 發佈失敗${NC}"
    fi
  else
    echo "ℹ️  跳過發佈，可稍後手動執行：npm run release"
  fi
else
  echo "ℹ️  跳過 npm 發佈（未登入）"
fi
echo ""

# 總結
echo "═══════════════════════════════════════════════════════"
echo "✅ 設定完成！"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📊 當前狀態:"
echo "  Git 倉庫：$(git remote get-url origin 2>/dev/null || echo '未設定')"
echo "  npm 用戶：$(npm whoami 2>/dev/null || echo '未登入')"
echo "  Git 分支：$(git branch)"
echo "  提交數：$(git rev-list --count HEAD)"
echo ""
echo "📋 下一步:"
if ! git remote -v | grep origin > /dev/null 2>&1; then
  echo "  1️⃣  設定 GitHub 遠端：git remote add origin <URL>"
fi
if ! npm whoami &> /dev/null; then
  echo "  2️⃣  登入 npm: npm login"
fi
echo "  3️⃣  推送至 GitHub: git push -u origin main"
echo "  4️⃣  發佈到 npm: npm run release"
echo ""
echo "═══════════════════════════════════════════════════════"
