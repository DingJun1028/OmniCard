#!/bin/bash
# 🔮 JunAiKey Soul Archive - npm 快速登入腳本

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "═══════════════════════════════════════════════════════"
echo "🔑 JunAiKey Soul Archive - npm 快速登入"
echo "═══════════════════════════════════════════════════════"
echo ""

cd /var/minis/shared/junaikey-soul-archive

echo "📋 Step 1: 開啟 npm 登入頁面..."
echo ""
echo "請點擊以下連結（或複製到瀏覽器）："
echo ""
echo -e "${GREEN}https://www.npmjs.com/login?next=/login/cli/cead46da-574a-4b64-ab9f-a2b032178b6b${NC}"
echo ""
echo "完成登入後，回到此終端按 Enter 繼續..."
echo ""

# 等待用戶確認
read -p "✅ 已完成瀏覽器登入？(按 Enter 繼續)"

echo ""
echo "📋 Step 2: 驗證登入狀態..."
if npm whoami > /dev/null 2>&1; then
  echo -e "${GREEN}✅ 登入成功！使用者：$(npm whoami)${NC}"
  echo ""
  
  echo "📋 Step 3: 執行 npm publish..."
  npm run release
  
  if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ 發佈成功！${NC}"
    echo "📦 套件頁面：https://www.npmjs.com/package/@junaikey/soul-archive"
  else
    echo ""
    echo -e "${RED}❌ 發佈失敗${NC}"
    echo "請檢查錯誤訊息並重試"
  fi
else
  echo ""
  echo -e "${RED}❌ 驗證失敗，尚未登入${NC}"
  echo ""
  echo "請重新執行："
  echo "  npm login"
  echo ""
  echo "然後執行："
  echo "  npm run release"
fi

echo ""
echo "═══════════════════════════════════════════════════════"
