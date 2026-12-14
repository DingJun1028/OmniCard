/**
 * 🔮 CRDT LWW + omni_cards SQLite 測試
 *
 * 與舊測試不同：本檔 import 編譯後的 dist（npm test 會先 build），
 * 並用 sql.js 真的執行 CREATE TABLE / INDEX / INSERT / SELECT，
 * 不是 mock 對照實作。
 */

const path = require('node:path');
const { mergeSoulEntities } = require('../dist/crdt-engine.js');
const {
  ALL_TABLES,
  OmniCardsTable,
  generateCreateTableSQL,
  generateInsertSQL,
  omniCardToRow,
  rowToOmniCard
} = require('../dist/sqlite-storage.js');

let passed = 0;
let failed = 0;

function test(name, condition) {
  if (condition) {
    console.log('✅ ' + name);
    passed++;
  } else {
    console.error('❌ ' + name);
    failed++;
  }
}

function makeEntity(overrides) {
  return {
    id: '123e4567-e89b-12d3-a456-426614174000',
    chapterId: 'CH01',
    title: '測試卡',
    content: '規則文字',
    status: 'draft',
    metadata: {
      createdAt: 1000,
      updatedAt: 1000,
      createdBy: 'dingjun',
      lastModifiedBy: 'dingjun',
      version: '1.0.0',
      language: 'zh-TW',
      tags: []
    },
    vectorClock: { nodeA: 1 },
    fieldHistory: {},
    ...overrides
  };
}

console.log('🔮 CRDT 數值衝突 LWW 測試\n');

// 並行寫入：舊版數值高（cost 5 / atk 7 / hp 7），新版平衡調降（3 / 4 / 4）
// Math.max 會黏住 5/7/7；LWW 必須採用較新的 3/4/4。
const older = makeEntity({
  title: '舊標題',
  costCpu: 5,
  costDataThreads: 2,
  atk: 7,
  hp: 7,
  loyalty: 5,
  vectorClock: { nodeA: 2, nodeB: 1 },
  metadata: {
    createdAt: 1000,
    updatedAt: 2000,
    createdBy: 'dingjun',
    lastModifiedBy: 'nodeA',
    version: '1.0.0',
    language: 'zh-TW',
    tags: [{ domain: 'GAME', category: 'dash', level: 3 }]
  }
});
const newer = makeEntity({
  title: '新標題',
  costCpu: 3,
  costDataThreads: 1,
  atk: 4,
  hp: 4,
  loyalty: 3,
  vectorClock: { nodeA: 1, nodeB: 2 },
  metadata: {
    createdAt: 1000,
    updatedAt: 3000,
    createdBy: 'dingjun',
    lastModifiedBy: 'nodeB',
    version: '1.0.1',
    language: 'zh-TW',
    tags: [{ domain: 'GAME', category: 'flying', level: 2 }]
  }
});

const { merged, conflicts, strategy } = mergeSoulEntities(older, newer);
test('並行寫入走 field-level', strategy === 'field-level');
test('costCpu LWW 調降 5→3（非 Math.max）', merged.costCpu === 3);
test('costDataThreads LWW 調降 2→1', merged.costDataThreads === 1);
test('atk LWW 調降 7→4（非 Math.max）', merged.atk === 4);
test('hp LWW 調降 7→4（非 Math.max）', merged.hp === 4);
test('loyalty LWW 調降 5→3', merged.loyalty === 3);
test('title LWW 採用較新者', merged.title === '新標題');
test('vectorClock 仍取 max 合併', merged.vectorClock.nodeA === 2 && merged.vectorClock.nodeB === 2);
test('metadata.updatedAt 取較新時間', merged.metadata.updatedAt === 3000);
test('metadata.lastModifiedBy 為勝者', merged.metadata.lastModifiedBy === 'nodeB');
test('tags OR-Set 聯集', merged.metadata.tags.length === 2);
const atkConflict = conflicts.find(c => c.field === 'atk');
test('atk 衝突有記錄且 resolvedValue=4', atkConflict && atkConflict.resolvedValue === 4);

// 交換律：merge(b, a) 結果相同
const reversed = mergeSoulEntities(newer, older).merged;
test(
  '交換律 merge(b,a) 數值相同',
  reversed.costCpu === 3 && reversed.atk === 4 && reversed.hp === 4 && reversed.title === '新標題'
);

// LWW 不是取小：較新者數值較高時採用較高值
const buffed = makeEntity({
  costCpu: 6,
  atk: 7,
  hp: 7,
  vectorClock: { nodeA: 1, nodeB: 3 },
  metadata: { ...newer.metadata, updatedAt: 4000 }
});
const buffMerged = mergeSoulEntities(older, buffed).merged;
test('較新者調升時採用調升值（非取小）', buffMerged.costCpu === 6 && buffMerged.atk === 7);

// updatedAt 相同 → lastModifiedBy 字典序 tie-break，兩種順序收斂一致
const tieA = makeEntity({
  atk: 2,
  vectorClock: { nodeA: 2, nodeB: 1 },
  metadata: { ...older.metadata, updatedAt: 5000, lastModifiedBy: 'nodeA' }
});
const tieB = makeEntity({
  atk: 6,
  vectorClock: { nodeA: 1, nodeB: 2 },
  metadata: { ...newer.metadata, updatedAt: 5000, lastModifiedBy: 'nodeB' }
});
test(
  '同時間戳 tie-break 交換律',
  mergeSoulEntities(tieA, tieB).merged.atk === 6 &&
    mergeSoulEntities(tieB, tieA).merged.atk === 6
);

// 數值只在一邊（較新者沒帶 atk）→ 保留既有值，不清掉
const noAtk = makeEntity({
  vectorClock: { nodeA: 1, nodeB: 2 },
  metadata: { ...newer.metadata, updatedAt: 6000 }
});
test('較新者缺欄位時保留既有 atk', mergeSoulEntities(older, noAtk).merged.atk === 7);

// 因果關係 → 直接採用較新者（不進 field-level）
const causalNewer = makeEntity({
  costCpu: 2,
  atk: 1,
  vectorClock: { nodeA: 3, nodeB: 1 },
  metadata: { ...newer.metadata, updatedAt: 7000 }
});
const causal = mergeSoulEntities(older, causalNewer);
test('因果關係採用較新者', causal.strategy === 'causal' && causal.merged.atk === 1);

console.log('\n🔮 omni_cards SQLite 測試\n');

async function sqliteTests() {
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs({
    locateFile: file => path.join(path.dirname(require.resolve('sql.js')), file)
  });
  const db = new SQL.Database();

  // 全部四張表（含索引）必須是可執行的 SQLite SQL
  for (const table of ALL_TABLES) {
    db.exec(generateCreateTableSQL(table));
  }
  test('四張表 CREATE TABLE/INDEX 可執行', true);

  const indexRows = db.exec(
    "SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='omni_cards' ORDER BY name"
  )[0].values.flat();
  for (const expected of [
    'idx_omni_cards_card_id',
    'idx_omni_cards_type',
    'idx_omni_cards_element',
    'idx_omni_cards_rarity',
    'idx_omni_cards_cost_cpu'
  ]) {
    test(`omni_cards 索引 ${expected} 存在`, indexRows.includes(expected));
  }
  test('無 idx_idx_ 雙重前綴索引', !indexRows.some(name => name.startsWith('idx_idx_')));

  const card = {
    soulId: '72616924-e26c-4a40-aeef-85c55f590d0e',
    cardId: 'OMNI-CORE-01',
    chapterId: 'CH00',
    name: '萬能元鑰核心',
    subtitle: '母牌・第一建築師之鑰',
    type: 'junaikey',
    rarity: 'legendary',
    element: 'spirit',
    color: 'prismatic',
    faction: 'JunAiKey 萬能代理',
    costCpu: 4,
    costDataThreads: 1,
    costAlt: '棄一張手牌',
    loyalty: 3,
    keywords: ['shroud'],
    trigger: 'passive',
    rulesText: '[-X] 奉獻換取神器',
    tags: ['core'],
    status: 'published',
    version: '1.0.0',
    system: { meceDimension: 1, plane: 'conceptual' },
    provenance: { designer: 'dingjun' }
  };

  const row = omniCardToRow(card, 1234567890);
  test('omniCardToRow keywords 序列化為 JSON', row.keywords === '["shroud"]');
  test('omniCardToRow 缺 atk 補 null', row.atk === null);
  test('omniCardToRow createdAt 補入', row.createdAt === 1234567890);

  const insert = generateInsertSQL(OmniCardsTable.name, row);
  db.run(insert.sql, insert.params);
  test('INSERT omni_cards 成功', true);

  const selected = db.exec(
    "SELECT cardId, costCpu, loyalty FROM omni_cards WHERE type='junaikey' AND costCpu=4"
  )[0].values;
  test('依 type+costCpu 查詢命中', selected.length === 1 && selected[0][0] === 'OMNI-CORE-01');

  const stmt = db.prepare('SELECT * FROM omni_cards WHERE cardId = ?');
  stmt.bind(['OMNI-CORE-01']);
  stmt.step();
  const fetched = stmt.getAsObject();
  stmt.free();
  const roundTripped = rowToOmniCard(fetched);
  test('rowToOmniCard keywords 解析回陣列', roundTripped.keywords[0] === 'shroud');
  test('rowToOmniCard system 解析回物件', roundTripped.system.meceDimension === 1);
  test('rowToOmniCard 省略 null 欄位（atk）', !('atk' in roundTripped));
  test('rowToOmniCard 保留 loyalty=3', roundTripped.loyalty === 3);

  // cardId UNIQUE
  let uniqueFailed = false;
  try {
    const dup = generateInsertSQL(
      OmniCardsTable.name,
      omniCardToRow({ ...card, soulId: '123e4567-e89b-12d3-a456-426614174001' })
    );
    db.run(dup.sql, dup.params);
  } catch {
    uniqueFailed = true;
  }
  test('cardId UNIQUE 擋下重複卡號', uniqueFailed);

  db.close();
}

sqliteTests()
  .catch(error => {
    console.error('❌ SQLite 測試例外', error);
    failed++;
  })
  .finally(() => {
    console.log(`\n結果：${passed} 通過，${failed} 失敗`);
    process.exit(failed > 0 ? 1 : 0);
  });
