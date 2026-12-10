#!/bin/bash
# 🔮 npm Token 設定腳本

echo "═══════════════════════════════════════════════════════"
echo "🔑 npm Token 設定精靈"
echo "═══════════════════════════════════════════════════════"
echo ""

echo "請按照以下步驟操作："
echo ""
echo "1️⃣  開啟 npm Token 管理頁面："
echo "   https://www.npmjs.com/settings/YOUR_USERNAME/tokens"
echo ""
echo "2️⃣  點擊 'Generate New Token'"
echo ""
echo "3️⃣  選擇 'Automation' 類型 (非 Read-only)"
echo ""
echo "4️⃣  複製產生的 token (開頭是 npm_XXXXXXXX)"
echo ""
read -p "✅ 完成後按 Enter，然後貼上你的 token: " npm_token

if [ -n "$npm_token" ]; then
  echo ""
  echo "📝 寫入 ~/.npmrc..."
  
  cat > ~/.npmrc << EOF
//registry.npmjs.org/:_authToken=$npm_token
EOF
  
  echo "✅ .npmrc 已建立"
  echo ""
  
  echo "📋 驗證登入狀態..."
  if npm whoami > /dev/null 2>&1; then
    echo "✅ 认证成功！使用者：$(npm whoami)"
    echo ""
    
    read -p "是否現在執行 npm publish？(y/n) " do_publish
    if [ "$do_publish" = "y" ]; then
      cd /var/minis/shared/junaikey-soul-archive
      npm run release
    fi
  else
    echo "❌ Token 無效或已過期"
    echo "請重新生成 token 並再次執行此腳本"
  fi
else
  echo "⚠️  未輸入 token"
fi

echo ""
echo "═══════════════════════════════════════════════════════"
