/**
 * 🔮 JunAiKey OmniCard Face 測試
 *
 * 寫法與 tests/test-soul-entity.js 相同：純 Node、不編譯 TS，
 * 用 mock 資料與本地對照實作，驗證 v2 牌面規則。
 */

const mockUUID = '123e4567-e89b-12d3-a456-426614174000';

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

// ── 本地對照實作（與 src/cards/omni-card-face.ts 相同規則）──

const VALID_TYPES = [
  'resource',
  'unit',
  'spell',
  'artifact',
  'enchantment',
  'junaikey',
  'land',
  'token',
  'event',
  'problem-situation',
  'problem-resolution',
  'trap',
  'environment'
];

const ELEMENTS_12 = [
  'fire',
  'water',
  'earth',
  'wind',
  'thunder',
  'light',
  'dark',
  'gold',
  'wood',
  'time',
  'space',
  'spirit'
];

const RARITY_DISPLAY_MAP = {
  C: 'common',
  R: 'rare',
  SR: 'epic',
  SSR: 'mythic',
  UR: 'mythic',
  SEC: 'cosmic'
};

const KEYWORD_WEIGHTS = {
  dash: 1.0,
  'first-strike': 0.8,
  shroud: 1.2,
  piercing: 0.7,
  slipstream: 0.5,
  taunt: 0.6,
  flying: 0.5,
  agile: 0.5
};

function calculatePowerBudget(face) {
  const keywordValue = (face.keywords || []).reduce(
    (sum, keyword) => sum + (KEYWORD_WEIGHTS[keyword] || 0),
    0
  );
  return (face.atk || 0) + (face.hp || 0) + keywordValue;
}

function estimateCost(face) {
  return Math.ceil(calculatePowerBudget(face) / 2);
}

function validateFace(face) {
  const errors = [];
  if (!VALID_TYPES.includes(face.type)) {
    errors.push('type: 不是有效的牌面類型');
  }
  if (face.costCpu < 0 || face.costCpu > 10) {
    errors.push('costCpu: 必須是 0-10');
  }
  if ((face.keywords || []).length > 3) {
    errors.push('keywords: 最多 3 個');
  }
  if (face.rulesText && face.rulesText.length > 120) {
    errors.push('rulesText: 最多 120 字');
  }
  if (face.type === 'junaikey') {
    if (face.loyalty === undefined) {
      errors.push('loyalty: JunAiKey 卡必須有 loyalty');
    }
    if (face.atk !== undefined || face.hp !== undefined) {
      errors.push('atk/hp: JunAiKey 卡不能有 atk/hp');
    }
  }
  if (face.type === 'unit') {
    if (face.atk === undefined || face.hp === undefined) {
      errors.push('atk/hp: 單位卡必須有 atk 與 hp');
    }
  }
  if (
    face.type === 'spell' ||
    face.type === 'trap' ||
    face.type === 'environment'
  ) {
    if (
      face.atk !== undefined ||
      face.hp !== undefined ||
      face.loyalty !== undefined
    ) {
      errors.push('atk/hp/loyalty: 法術／陷阱／環境卡不能有 atk/hp/loyalty');
    }
  }
  return { valid: errors.length === 0, errors };
}

const hermes = {
  soulId: mockUUID,
  cardId: 'DC01-001',
  chapterId: 'CH01',
  name: '迅捷神使·荷米斯',
  type: 'unit',
  rarity: 'mythic',
  element: 'wind',
  color: 'blue',
  faction: 'Cyber_Aether',
  costCpu: 3,
  costDataThreads: 0,
  atk: 3,
  hp: 3,
  keywords: ['dash', 'first-strike'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERMES_EMBARGO_INTERCEPT',
  rulesText: '進場時，封緘對手一張高費卡 1 回合，該卡費用 +2。',
  flavorText: '訊息比光更快。',
  tags: ['使者', '速攻'],
  status: 'published',
  version: '1.4.0'
};

const omniKeyCore = {
  soulId: '72616924-e26c-4a40-aeef-85c55f590d0e',
  cardId: 'OMNI-CORE-01',
  chapterId: 'CH00',
  name: '萬用元鑰核心',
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
  effectId: 'EFFECT_OMNI_CORE_MASTER_KEY',
  rulesText: '[+1] 檢索一張奧義卡；[-X] 奉獻換取神器；[-10] 萬能終結。',
  flavorText: '以神聖代碼契約鑄造永恆架構，在熵增的混沌中開闢秩序之路。',
  tags: ['核心', '母牌', 'JunAiKey', '萬能'],
  status: 'published',
  version: '1.4.0'
};

console.log('🔮 JunAiKey OmniCard Face 測試套件\n');
console.log('═══════════════════════════════════\n');

// Test 1: 類型與改名
console.log('🃏 牌面類型測試');
console.log('───────────────────────────────────────');

test('Test 1: junaikey 是有效類型', VALID_TYPES.includes('junaikey'));
test(
  'Test 2: planeswalker 不是有效類型',
  !VALID_TYPES.includes('planeswalker')
);

// Test 2: 荷米斯範例
console.log('\n⚡ 荷米斯範例測試');
console.log('───────────────────────────────────────');

test('Test 3: 荷米斯卡號是 DC01-001', hermes.cardId === 'DC01-001');
test('Test 4: 荷米斯費用是 3', hermes.costCpu === 3);
test('Test 5: 荷米斯攻 3 防 3', hermes.atk === 3 && hermes.hp === 3);
test(
  'Test 6: 荷米斯有關鍵字 dash + first-strike',
  hermes.keywords.includes('dash') &&
    hermes.keywords.includes('first-strike')
);
test(
  'Test 7: 荷米斯強度值是 7.8',
  Math.abs(calculatePowerBudget(hermes) - 7.8) < 0.001
);
test(
  'Test 8: 荷米斯估算費用是 3-4',
  estimateCost(hermes) >= 3 && estimateCost(hermes) <= 4
);
test('Test 9: 荷米斯牌面驗證通過', validateFace(hermes).valid);

// Test 3: JunAiKey 核心範例
console.log('\n🔮 JunAiKey 核心測試');
console.log('───────────────────────────────────────');

test('Test 10: 萬用元鑰核心類型是 junaikey', omniKeyCore.type === 'junaikey');
test('Test 11: 萬用元鑰核心忠誠度是 3', omniKeyCore.loyalty === 3);
test(
  'Test 12: 萬用元鑰核心沒有 atk/hp',
  omniKeyCore.atk === undefined && omniKeyCore.hp === undefined
);
test('Test 13: 萬用元鑰核心牌面驗證通過', validateFace(omniKeyCore).valid);

// Test 4: 跨欄位規則
console.log('\n📏 跨欄位規則測試');
console.log('───────────────────────────────────────');

test(
  'Test 14: 單位卡缺 hp 驗證不通過',
  !validateFace({ ...hermes, hp: undefined }).valid
);
test(
  'Test 15: JunAiKey 卡缺 loyalty 驗證不通過',
  !validateFace({ ...omniKeyCore, loyalty: undefined }).valid
);
test(
  'Test 16: 法術卡有 atk 驗證不通過',
  !validateFace({ ...hermes, type: 'spell' }).valid
);

// Test 5: 範圍與長度
console.log('\n🔢 範圍與長度測試');
console.log('───────────────────────────────────────');

test(
  'Test 17: 費用 11 驗證不通過',
  !validateFace({ ...hermes, costCpu: 11 }).valid
);
test(
  'Test 18: 關鍵字 4 個驗證不通過',
  !validateFace({
    ...hermes,
    keywords: ['dash', 'first-strike', 'flying', 'taunt']
  }).valid
);
test(
  'Test 19: 規則文字超過 120 字驗證不通過',
  !validateFace({ ...hermes, rulesText: '規'.repeat(121) }).valid
);

// Test 6: 稀有度與元素對照
console.log('\n🏷️  稀有度與元素測試');
console.log('───────────────────────────────────────');

test('Test 20: SR 對照為 epic', RARITY_DISPLAY_MAP.SR === 'epic');
test('Test 21: SSR 對照為 mythic', RARITY_DISPLAY_MAP.SSR === 'mythic');
test('Test 22: SEC 對照為 cosmic', RARITY_DISPLAY_MAP.SEC === 'cosmic');
test('Test 23: 元素總數是 12', ELEMENTS_12.length === 12);
test('Test 24: 元素包含 spirit 靈', ELEMENTS_12.includes('spirit'));

// Test 25-29: 陷阱與環境類型（2026-12-11 新增）
console.log('\n🪤 陷阱與環境類型測試');
console.log('───────────────────────────────────────');

test('Test 25: 類型總數是 13', VALID_TYPES.length === 13);
test(
  'Test 26: trap 與 environment 是有效類型',
  VALID_TYPES.includes('trap') && VALID_TYPES.includes('environment')
);

const trapCard = {
  soulId: mockUUID,
  cardId: 'DC01-041',
  chapterId: 'CH01',
  name: '零度封閉網',
  type: 'trap',
  rarity: 'rare',
  element: 'space',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 2,
  costDataThreads: 0,
  keywords: ['shroud'],
  trigger: 'attack',
  effectId: 'EFFECT_DC01_041_ZERO_SEAL',
  rulesText: '對手攻擊時觸發：凍結攻擊單位 1 回合。',
  tags: ['陷阱', '凍結'],
  status: 'draft',
  version: '2.0.0'
};

const environmentCard = {
  soulId: mockUUID,
  cardId: 'DC01-051',
  chapterId: 'CH01',
  name: '新亞歷山大特區',
  subtitle: '雨夜石階',
  type: 'environment',
  rarity: 'rare',
  element: 'space',
  color: 'golden',
  faction: '奧林帕斯',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  trigger: 'passive',
  effectId: 'EFFECT_DC01_051_NEW_ALEXANDRIA',
  rulesText: '場上所有單位獲得 +1 防禦。',
  tags: ['環境', '場域'],
  status: 'draft',
  version: '2.0.0'
};

test('Test 27: 陷阱卡無攻防忠誠度驗證通過', validateFace(trapCard).valid);
test('Test 28: 環境卡無攻防忠誠度驗證通過', validateFace(environmentCard).valid);
test(
  'Test 29: 陷阱卡有 atk 驗證不通過',
  !validateFace({ ...trapCard, atk: 1 }).valid
);
test(
  'Test 30: 環境卡有 loyalty 驗證不通過',
  !validateFace({ ...environmentCard, loyalty: 1 }).valid
);

console.log('\n═══════════════════════════════════');
console.log(`結果：${passed} 通過，${failed} 失敗`);

if (failed === 0) {
  console.log('\n✅ 所有測試通過！OmniCard Face 模組就緒。\n');
}

process.exit(failed > 0 ? 1 : 0);
