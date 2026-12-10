#!/bin/bash
# 🔮 JunAiKey Soul Archive - Dashboard 整合腳本
set -e

SOUL_ARCHIVE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DASHBOARD_DIR="/var/minis/shared/JunAiKey-Dashboard"

echo "═══════════════════════════════════════════"
echo "🔮 JunAiKey Soul Archive → Dashboard 整合"
echo "═══════════════════════════════════════════"

if [ ! -d "$DASHBOARD_DIR" ]; then
  echo "❌ Dashboard 目錄不存在：$DASHBOARD_DIR"
  exit 1
fi

echo "✅ Dashboard 目錄存在: $DASHBOARD_DIR"

mkdir -p "$DASHBOARD_DIR/src/entities"
mkdir -p "$DASHBOARD_DIR/src/engine"
mkdir -p "$DASHBOARD_DIR/src/storage"
mkdir -p "$DASHBOARD_DIR/src/workflows"

echo ""
echo "📦 複製核心模組..."
cp "$SOUL_ARCHIVE_DIR/src/soul-entity.ts" "$DASHBOARD_DIR/src/entities/"
echo "  ✅ soul-entity.ts → src/entities/"

cp "$SOUL_ARCHIVE_DIR/src/crdt-engine.ts" "$DASHBOARD_DIR/src/engine/"
echo "  ✅ crdt-engine.ts → src/engine/"

cp "$SOUL_ARCHIVE_DIR/src/sqlite-storage.ts" "$DASHBOARD_DIR/src/storage/sqlite-wasm.ts"
echo "  ✅ sqlite-storage.ts → src/storage/"

cp -r "$SOUL_ARCHIVE_DIR/src/temporal" "$DASHBOARD_DIR/src/workflows/soul-sync"
echo "  ✅ temporal/ → src/workflows/soul-sync/"

cp "$SOUL_ARCHIVE_DIR/docs/DASHBOARD-INTEGRATION.md" "$DASHBOARD_DIR/docs/SOUL-ARCHIVE-GUIDE.md"
echo "  ✅ DASHBOARD-INTEGRATION.md → docs/SOUL-ARCHIVE-GUIDE.md"

echo ""
echo "✅ 整合完成！"
echo ""
echo "📋 下一步:"
echo "  cd $DASHBOARD_DIR"
echo "  pnpm add @sinclair/typebox sql.js"
echo "  更新 tsconfig.json 加入路徑別名"
