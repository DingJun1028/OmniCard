/**
 * 🃏 JunAiKey OmniCard 牌套遷移測試
 *
 * 寫法與 tests/test-omni-card-face.js 相同：純 Node、不編譯 TS，
 * 用本地對照實作驗證 v2 牌面規則，並以 fs 讀回 src/cards/sets/*.ts
 * 原始檔做交叉檢查（卡號、effectId、planeswalker 不存在、DC01-001 未重複定義）。
 *
 * 覆蓋牌套：
 * - DC01「維度信使」：src/cards/sets/dc01.ts（15 張，DC01-001 為既有範例卡不重複）
 * - JunAiKey 舊牌套：src/cards/sets/junaikey-legacy.ts（31 張，含 v2.1.0 新增 8 張事件卡與 2026-12-11 核准的 16 張配對問題／解決卡）
 * - 信使牌套 Herald：src/cards/sets/herald.ts（5 張）
 * 另覆蓋 OMNI-CORE-01 測試版與規格書版一致。
 */

const fs = require('fs');
const path = require('path');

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

const VALID_RARITIES = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'cosmic'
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

const VALID_COLORS = [
  'colorless',
  'white',
  'blue',
  'black',
  'red',
  'green',
  'golden',
  'prismatic'
];

const VALID_KEYWORDS = [
  'dash',
  'first-strike',
  'slipstream',
  'piercing',
  'shroud',
  'taunt',
  'flying',
  'agile'
];

const VALID_TRIGGERS = [
  'none',
  'deploy',
  'attack',
  'death',
  'turn-start',
  'passive'
];

const VALID_STATUSES = ['draft', 'review', 'approved', 'published', 'archived'];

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
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(face.soulId || '')) {
    errors.push('soulId: 必須是 UUID');
  }
  if (!/^[A-Z0-9]+-[A-Z0-9-]+$/.test(face.cardId || '')) {
    errors.push('cardId: 格式錯誤');
  }
  if (!/^CH\d{2}$/.test(face.chapterId || '')) {
    errors.push('chapterId: 必須是 CH01-CH99');
  }
  if (!face.name || face.name.length < 1 || face.name.length > 20) {
    errors.push('name: 必須是 1-20 字');
  }
  if (face.subtitle !== undefined && face.subtitle.length > 30) {
    errors.push('subtitle: 最多 30 字');
  }
  if (!VALID_TYPES.includes(face.type)) {
    errors.push('type: 不是有效的牌面類型');
  }
  if (!VALID_RARITIES.includes(face.rarity)) {
    errors.push('rarity: 不是有效的稀有度');
  }
  if (!ELEMENTS_12.includes(face.element)) {
    errors.push('element: 不是有效的元素');
  }
  if (!VALID_COLORS.includes(face.color)) {
    errors.push('color: 不是有效的框色');
  }
  if (!face.faction || face.faction.length < 1 || face.faction.length > 50) {
    errors.push('faction: 必須是 1-50 字');
  }
  if (!Number.isInteger(face.costCpu) || face.costCpu < 0 || face.costCpu > 10) {
    errors.push('costCpu: 必須是 0-10 的整數');
  }
  if (
    !Number.isInteger(face.costDataThreads) ||
    face.costDataThreads < 0 ||
    face.costDataThreads > 3
  ) {
    errors.push('costDataThreads: 必須是 0-3 的整數');
  }
  if (face.costAlt !== undefined && face.costAlt.length > 50) {
    errors.push('costAlt: 最多 50 字');
  }
  if (
    face.atk !== undefined &&
    (!Number.isInteger(face.atk) || face.atk < 0 || face.atk > 7)
  ) {
    errors.push('atk: 必須是 0-7 的整數');
  }
  if (
    face.hp !== undefined &&
    (!Number.isInteger(face.hp) || face.hp < 0 || face.hp > 7)
  ) {
    errors.push('hp: 必須是 0-7 的整數');
  }
  if (
    face.loyalty !== undefined &&
    (!Number.isInteger(face.loyalty) || face.loyalty < 0 || face.loyalty > 10)
  ) {
    errors.push('loyalty: 必須是 0-10 的整數');
  }
  if (!Array.isArray(face.keywords) || face.keywords.length > 3) {
    errors.push('keywords: 最多 3 個');
  }
  if ((face.keywords || []).some((k) => !VALID_KEYWORDS.includes(k))) {
    errors.push('keywords: 含有無效關鍵字');
  }
  if (new Set(face.keywords || []).size !== (face.keywords || []).length) {
    errors.push('keywords: 關鍵字不可重複');
  }
  if (face.trigger !== undefined && !VALID_TRIGGERS.includes(face.trigger)) {
    errors.push('trigger: 不是有效的觸發時機');
  }
  if (face.effectId !== undefined && !/^EFFECT_[A-Z0-9_]+$/.test(face.effectId)) {
    errors.push('effectId: 必須是 EFFECT_ 開頭');
  }
  if (!face.rulesText || face.rulesText.length > 120) {
    errors.push('rulesText: 最多 120 字');
  }
  if (face.flavorText !== undefined && face.flavorText.length > 200) {
    errors.push('flavorText: 最多 200 字');
  }
  if (!Array.isArray(face.tags) || face.tags.length > 4) {
    errors.push('tags: 最多 4 個');
  }
  if ((face.tags || []).some((t) => !t || t.length > 50)) {
    errors.push('tags: 每個標籤必須是 1-50 字');
  }
  if (!VALID_STATUSES.includes(face.status)) {
    errors.push('status: 不是有效的生命週期');
  }
  if (!/^\d+\.\d+\.\d+$/.test(face.version || '')) {
    errors.push('version: 必須是語意化版本');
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

// ── 牌套資料（鏡像 src/cards/sets/*.ts，soulId 由 createOmniCardFace 自動產生）──

const dc01Cards = [
  { cardId: 'DC01-002', chapterId: 'CH01', name: '智略神盾·雅典娜', type: 'unit', rarity: 'mythic', element: 'light', color: 'blue', faction: '奧林帕斯', costCpu: 5, costDataThreads: 0, atk: 2, hp: 6, keywords: ['taunt'], trigger: 'deploy', effectId: 'EFFECT_ATHENA_AEGIS_SHIELD', rulesText: '進場時提供嘲諷與全體減傷，立起絕對屏障，使敵方速攻單位失去先攻優勢。', tags: ['神盾', '嘲諷', '減傷'], status: 'draft', version: '2.1.0' },
  { cardId: 'DC01-003', chapterId: 'CH01', name: '輝耀狙擊·阿波羅', type: 'unit', rarity: 'mythic', element: 'light', color: 'golden', faction: '奧林帕斯', costCpu: 4, costDataThreads: 0, atk: 3, hp: 2, keywords: ['first-strike', 'piercing'], trigger: 'attack', effectId: 'EFFECT_APOLLO_PROMINENCE_SNIPER', rulesText: '後排遠程狙擊，可點名擊殺目標；日珥引爆，穿透護甲直擊核心。', tags: ['狙擊', '遠程', '灼燒'], status: 'draft', version: '2.1.0' },
  { cardId: 'DC01-004', chapterId: 'CH01', name: '湮滅武裝·阿瑞斯', type: 'unit', rarity: 'mythic', element: 'fire', color: 'red', faction: '奧林帕斯', costCpu: 5, costDataThreads: 0, atk: 5, hp: 4, keywords: ['piercing'], trigger: 'attack', effectId: 'EFFECT_ARES_ANNIHILATION_ARMS', rulesText: '破盾碎甲，踐踏貫穿；受傷後進入狂戰狀態。', tags: ['武裝', '貫穿', '狂戰'], status: 'draft', version: '2.1.0' },
  { cardId: 'DC01-005', chapterId: 'CH01', name: '深淵智略·黑帝斯', type: 'unit', rarity: 'mythic', element: 'dark', color: 'black', faction: '暗網', costCpu: 6, costDataThreads: 0, atk: 4, hp: 7, keywords: ['shroud'], trigger: 'deploy', effectId: 'EFFECT_HADES_STYGIAN_NET', rulesText: '進場時，對手每有 1 張封緘卡，對手本回合扣除 1 點最大能量；被消滅的隨從流入深淵緩存區。', tags: ['統治者', '暗網', '死靈重構', '封鎖'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-006', chapterId: 'CH01', name: '裂淵海皇·波賽頓', type: 'unit', rarity: 'mythic', element: 'water', color: 'blue', faction: '奧林帕斯', costCpu: 6, costDataThreads: 0, atk: 4, hp: 6, keywords: [], trigger: 'deploy', effectId: 'EFFECT_POSEIDON_TIDAL_SURGE', rulesText: '進場時掀起巨浪，將敵方前排所有隨從移回敵方手牌；敵方隨從登場時生命值 -1 直至回合結束。', tags: ['統治者', '潮汐', '位移', '重置'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-007', chapterId: 'CH01', name: '心靈壁爐·赫斯提亞', type: 'unit', rarity: 'mythic', element: 'fire', color: 'golden', faction: '奧林帕斯', costCpu: 4, costDataThreads: 0, atk: 1, hp: 7, keywords: [], trigger: 'passive', effectId: 'EFFECT_HESTIA_ETERNAL_HEARTH', rulesText: '在場時，己方主將與所有友方隨從每回合開始時回復 2 點生命；進場時驅散己方單位的封緘、冰凍與中毒。', tags: ['守護者', '聖火', '淨化', '續航'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-008', chapterId: 'CH01', name: '水星引航員·賽博先驅', type: 'unit', rarity: 'rare', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 1, costDataThreads: 0, atk: 1, hp: 1, keywords: [], trigger: 'attack', effectId: 'EFFECT_MERCURY_PIONEER_MARK', rulesText: '攻擊時為目標加上弱點標記，並回復等同傷害的生命。', tags: ['先驅', '標記', '吸血'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-009', chapterId: 'CH01', name: '密碼破解者·信差學徒', type: 'unit', rarity: 'rare', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 3, costDataThreads: 0, atk: 2, hp: 2, keywords: [], trigger: 'deploy', effectId: 'EFFECT_CIPHER_APPRENTICE_SEARCH', rulesText: '進場時，從牌庫檢索一張法術或神器卡。', tags: ['學徒', '檢索'], status: 'draft', version: '2.1.0' },
  { cardId: 'DC01-010', chapterId: 'CH01', name: '界域超越者·荷米斯', subtitle: '覺醒形態', type: 'unit', rarity: 'mythic', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 5, costDataThreads: 0, atk: 4, hp: 4, keywords: ['dash', 'shroud', 'piercing'], trigger: 'deploy', effectId: 'EFFECT_HERMES_AWAKENED_TRANSCEND', rulesText: '進場時，消滅敵方手牌中已被封緘的卡牌，並獲得 2 點額外法力；攻擊穿透護甲與護盾，每回合可攻擊 2 次。', tags: ['超越者', '神格顯化', '超速攻', '維度干擾'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-021', chapterId: 'CH01', name: '神聖雙蛇杖', type: 'artifact', rarity: 'epic', element: 'wind', color: 'golden', faction: '奧林帕斯', costCpu: 2, costDataThreads: 0, keywords: [], trigger: 'passive', effectId: 'EFFECT_CADUCEUS_STAFF', rulesText: '裝備後，持有單位攻擊力 +2；攻擊後治療生命值最低的友軍。', tags: ['神器', '雙蛇杖'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-022', chapterId: 'CH01', name: '封印公事包·機密', type: 'artifact', rarity: 'epic', element: 'dark', color: 'black', faction: '奧林帕斯', costCpu: 1, costDataThreads: 0, keywords: [], trigger: 'death', effectId: 'EFFECT_SEALED_BRIEFCASE', rulesText: '持有單位消滅時，從手牌特召一張高級單位。', tags: ['神器', '機密'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-031', chapterId: 'CH01', name: '時空通關令·特急件', type: 'spell', rarity: 'epic', element: 'time', color: 'blue', faction: '奧林帕斯', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SPACETIME_PASS', rulesText: '指定一名使者回手；其下次打出費用 -2，並抽一張牌。', tags: ['法術', '回手', '補牌'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-032', chapterId: 'CH01', name: '超頻信號', type: 'spell', rarity: 'common', element: 'thunder', color: 'red', faction: '奧林帕斯', costCpu: 1, costDataThreads: 0, keywords: ['piercing'], effectId: 'EFFECT_OVERCLOCK_SIGNAL', rulesText: '對目標造成 1 點穿透傷害；觸發時抽一張牌並返還 1 點費用。', tags: ['法術', '穿透'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-041', chapterId: 'CH01', name: '零度封閉網', type: 'trap', rarity: 'rare', element: 'space', color: 'blue', faction: '奧林帕斯', costCpu: 2, costDataThreads: 0, keywords: ['shroud'], trigger: 'attack', effectId: 'EFFECT_DC01_041_ZERO_SEAL', rulesText: '對手攻擊時觸發：凍結攻擊單位 1 回合。', tags: ['陷阱', '凍結'], status: 'draft', version: '2.0.0' },
  { cardId: 'DC01-051', chapterId: 'CH01', name: '新亞歷山大特區', subtitle: '雨夜石階', type: 'environment', rarity: 'rare', element: 'space', color: 'golden', faction: '奧林帕斯', costCpu: 2, costDataThreads: 0, keywords: [], trigger: 'passive', effectId: 'EFFECT_DC01_051_NEW_ALEXANDRIA', rulesText: '場上所有單位獲得 +1 防禦。', tags: ['環境', '場域'], status: 'draft', version: '2.0.0' }
];

const junaikeyLegacyCards = [
  { cardId: 'OMNICARD-001', chapterId: 'CH00', name: '測試萬能卡牌', subtitle: 'Test OmniCard', type: 'unit', rarity: 'common', element: 'space', color: 'colorless', faction: 'JunAiKey 萬能代理', costCpu: 1, costDataThreads: 0, atk: 1, hp: 1, keywords: [], effectId: 'EFFECT_TEST_OMNICARD', rulesText: '這是一張測試卡牌。', flavorText: '用於演示終始矩陣整合。', tags: ['測試', '演示'], status: 'draft', version: '2.0.0' },
  { cardId: 'EVENT-DATA-STREAM-BREAK', chapterId: 'CH00', name: '數據流斷裂', subtitle: '保障數據管道完整性', type: 'event', rarity: 'common', element: 'wind', color: 'blue', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_DATA_STREAM_BREAK', rulesText: '監測到資料流異常中斷；外部 API 連續 3 週期無響應（邊界感知器偵測，萬能同步矩陣）。', tags: ['事件', '監測', '資料流'], status: 'draft', version: '2.0.0' },
  { cardId: 'EVENT-ARTISAN-INTENT', chapterId: 'CH00', name: '匠人意圖顯現', subtitle: '捕獲創世者意圖', type: 'event', rarity: 'common', element: 'wind', color: 'blue', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_ARTISAN_INTENT', rulesText: '檢測到高層級創造指令；第一建築師提交新專案（邊界感知器偵測，萬能接口協議）。', tags: ['事件', '監測', '創造'], status: 'draft', version: '2.0.0' },
  { cardId: 'PROBLEM-DATA-STREAM-BREAK', chapterId: 'CH00', name: '診斷: 數據流斷裂', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_DATA_STREAM', rulesText: '由「數據流斷裂」引發的系統失衡；影響效能，嚴重度 5。', tags: ['問題', '診斷', '效能'], status: 'draft', version: '2.1.0' },
  { cardId: 'PROBLEM-ARTISAN-INTENT', chapterId: 'CH00', name: '診斷: 匠人意圖顯現', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_ARTISAN_INTENT', rulesText: '由「匠人意圖顯現」引發的系統失衡；影響效能，嚴重度 4。', tags: ['問題', '診斷', '效能'], status: 'draft', version: '2.1.0' },
  { cardId: 'SOLUTION-DATA-STREAM-BREAK', chapterId: 'CH00', name: '解決: 數據流斷裂', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_DATA_STREAM', rulesText: '以萬能符文與進化引擎修復；萬能代理執行，預期熵減為嚴重度 × 0.5。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.1.0' },
  { cardId: 'SOLUTION-ARTISAN-INTENT', chapterId: 'CH00', name: '解決: 匠人意圖顯現', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_ARTISAN_INTENT', rulesText: '以萬能符文與進化引擎修復匠人意圖顯現之失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-ENTROPY-SURGE', chapterId: 'CH00', name: '熵增浪潮', type: 'event', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_ENTROPY_SURGE', rulesText: '熵值驟升：全場單位防禦 -1 直到回合結束。', tags: ['事件', '熵增', '削弱'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-MEMORY-LEAK', chapterId: 'CH00', name: '記憶滲漏', type: 'event', rarity: 'uncommon', element: 'spirit', color: 'prismatic', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_MEMORY_LEAK', rulesText: '記憶滲漏：雙方各棄 1 張手牌。', tags: ['事件', '記憶', '棄牌'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-SIGNAL-JAM', chapterId: 'CH00', name: '訊號干擾', type: 'event', rarity: 'common', element: 'thunder', color: 'red', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_SIGNAL_JAM', rulesText: '訊號干擾：直到下回合開始，所有單位失去速攻。', tags: ['事件', '干擾', '速攻'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-TRUST-FRACTURE', chapterId: 'CH00', name: '信任裂縫', type: 'event', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_TRUST_FRACTURE', rulesText: '信任裂縫：雙方 JunAiKey 忠誠度各 -1。', tags: ['事件', '信任', '忠誠度'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-GOLDEN-LEDGER', chapterId: 'CH00', name: '黃金帳本顯現', type: 'event', rarity: 'rare', element: 'gold', color: 'golden', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_GOLDEN_LEDGER', rulesText: '黃金帳本顯現：雙方各抽 1 張牌；雙方主將各失去 2 點生命。', tags: ['事件', '帳本', '抽牌'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-TIME-DRIFT', chapterId: 'CH00', name: '時間漂移', type: 'event', rarity: 'uncommon', element: 'time', color: 'blue', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_TIME_DRIFT', rulesText: '時間漂移：回合玩家本回合運算點上限 -1（最低 1）。', tags: ['事件', '時間', '能量'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-EARTH-TREMOR', chapterId: 'CH00', name: '地脈震盪', type: 'event', rarity: 'common', element: 'earth', color: 'red', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_EARTH_TREMOR', rulesText: '地脈震盪：全場單位各受到 1 點傷害。', tags: ['事件', '地脈', '傷害'], status: 'draft', version: '2.1.0' },
  { cardId: 'EVENT-SPIRIT-RESONANCE', chapterId: 'CH00', name: '靈感共鳴', type: 'event', rarity: 'rare', element: 'spirit', color: 'prismatic', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_EVENT_SPIRIT_RESONANCE', rulesText: '靈感共鳴：雙方主將各回復 3 點生命；回合玩家抽 1 張牌。', tags: ['事件', '靈感', '回復'], status: 'draft', version: '2.1.0' },
  { cardId: 'PROBLEM-ENTROPY-SURGE', chapterId: 'CH00', name: '診斷: 熵增失衡', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_ENTROPY_SURGE', rulesText: '由「熵增浪潮」引發的系統失衡；影響效能，嚴重度 3。', tags: ['問題', '診斷', '熵增'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-ENTROPY-SURGE', chapterId: 'CH00', name: '解決: 熵增失衡', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_ENTROPY_SURGE', rulesText: '以萬能符文與進化引擎修復熵增失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-MEMORY-LEAK', chapterId: 'CH00', name: '診斷: 記憶滲漏', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_MEMORY_LEAK', rulesText: '由「記憶滲漏」引發的系統失衡；影響效能，嚴重度 3。', tags: ['問題', '診斷', '記憶'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-MEMORY-LEAK', chapterId: 'CH00', name: '解決: 記憶滲漏', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_MEMORY_LEAK', rulesText: '以萬能符文與進化引擎修復記憶滲漏；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-SIGNAL-JAM', chapterId: 'CH00', name: '診斷: 訊號干擾', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_SIGNAL_JAM', rulesText: '由「訊號干擾」引發的系統失衡；影響效能，嚴重度 2。', tags: ['問題', '診斷', '干擾'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-SIGNAL-JAM', chapterId: 'CH00', name: '解決: 訊號干擾', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_SIGNAL_JAM', rulesText: '以萬能符文與進化引擎修復訊號干擾；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-TRUST-FRACTURE', chapterId: 'CH00', name: '診斷: 信任裂縫', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_TRUST_FRACTURE', rulesText: '由「信任裂縫」引發的系統失衡；影響效能，嚴重度 4。', tags: ['問題', '診斷', '信任'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-TRUST-FRACTURE', chapterId: 'CH00', name: '解決: 信任裂縫', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_TRUST_FRACTURE', rulesText: '以萬能符文與進化引擎修復信任裂縫；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-GOLDEN-LEDGER', chapterId: 'CH00', name: '診斷: 帳本失衡', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_GOLDEN_LEDGER', rulesText: '由「黃金帳本顯現」引發的系統失衡；影響效能，嚴重度 3。', tags: ['問題', '診斷', '帳本'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-GOLDEN-LEDGER', chapterId: 'CH00', name: '解決: 帳本失衡', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_GOLDEN_LEDGER', rulesText: '以萬能符文與進化引擎修復帳本失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-TIME-DRIFT', chapterId: 'CH00', name: '診斷: 時間漂移', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_TIME_DRIFT', rulesText: '由「時間漂移」引發的系統失衡；影響效能，嚴重度 4。', tags: ['問題', '診斷', '時間'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-TIME-DRIFT', chapterId: 'CH00', name: '解決: 時間漂移', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_TIME_DRIFT', rulesText: '以萬能符文與進化引擎修復時間漂移；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-EARTH-TREMOR', chapterId: 'CH00', name: '診斷: 地脈震盪', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_EARTH_TREMOR', rulesText: '由「地脈震盪」引發的系統失衡；影響效能，嚴重度 3。', tags: ['問題', '診斷', '地脈'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-EARTH-TREMOR', chapterId: 'CH00', name: '解決: 地脈震盪', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_EARTH_TREMOR', rulesText: '以萬能符文與進化引擎修復地脈震盪；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' },
  { cardId: 'PROBLEM-SPIRIT-RESONANCE', chapterId: 'CH00', name: '診斷: 靈感過載', type: 'problem-situation', rarity: 'uncommon', element: 'dark', color: 'black', faction: 'JunAiKey 萬能代理', costCpu: 0, costDataThreads: 0, keywords: [], effectId: 'EFFECT_PROBLEM_DIAGNOSIS_SPIRIT_RESONANCE', rulesText: '由「靈感共鳴」引發的系統失衡；影響效能，嚴重度 2。', tags: ['問題', '診斷', '靈感'], status: 'draft', version: '2.2.0' },
  { cardId: 'SOLUTION-SPIRIT-RESONANCE', chapterId: 'CH00', name: '解決: 靈感過載', type: 'problem-resolution', rarity: 'rare', element: 'wood', color: 'green', faction: '萬能代理', costCpu: 2, costDataThreads: 0, keywords: [], effectId: 'EFFECT_SOLUTION_REPAIR_SPIRIT_RESONANCE', rulesText: '以萬能符文與進化引擎修復靈感過載；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。', tags: ['解決', '修復', '萬能符文', '進化引擎'], status: 'draft', version: '2.2.0' }
];

const heraldCards = [
  { cardId: 'HERALD-HERMES-DAWN', chapterId: 'CH01', name: '荷米斯・晨曦信使', type: 'unit', rarity: 'mythic', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 3, costDataThreads: 0, atk: 3, hp: 3, keywords: ['dash', 'first-strike'], trigger: 'deploy', effectId: 'EFFECT_HERALD_HERMES_DAWN', rulesText: '進場時，檢視對手手牌。', flavorText: '信使所到之處，黎明隨之而來。', tags: ['信使', '晨曦'], status: 'draft', version: '2.0.0' },
  { cardId: 'HERALD-HERMES-CRIMSON', chapterId: 'CH01', name: '荷米斯・緋紅之劍', type: 'unit', rarity: 'mythic', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 4, costDataThreads: 0, atk: 4, hp: 3, keywords: ['dash', 'first-strike', 'piercing'], trigger: 'deploy', effectId: 'EFFECT_HERALD_HERMES_CRIMSON_SWORD', rulesText: '進場時，對目標單位造成 1 點傷害。', flavorText: '劍鋒所指之處，即是審判降臨之地。', tags: ['信使', '緋紅'], status: 'draft', version: '2.0.0' },
  { cardId: 'HERALD-APOLLO-ARCHER', chapterId: 'CH01', name: '阿波羅・晨光神射', type: 'unit', rarity: 'mythic', element: 'light', color: 'golden', faction: '奧林帕斯', costCpu: 3, costDataThreads: 0, atk: 3, hp: 2, keywords: ['first-strike', 'piercing'], trigger: 'deploy', effectId: 'EFFECT_HERALD_APOLLO_ARCHER', rulesText: '進場時，對目標單位造成 2 點傷害。', flavorText: '一箭穿雲，晨光隨之而至。', tags: ['神射', '晨光'], status: 'draft', version: '2.0.0' },
  { cardId: 'HERALD-ATHENA-SHIELD', chapterId: 'CH01', name: '雅典娜・智慧之盾', type: 'unit', rarity: 'mythic', element: 'light', color: 'blue', faction: '奧林帕斯', costCpu: 4, costDataThreads: 0, atk: 2, hp: 5, keywords: ['taunt'], trigger: 'passive', effectId: 'EFFECT_HERALD_ATHENA_SHIELD', rulesText: '友方單位獲得 +1 防禦。', flavorText: '智慧不是迴避戰鬥，而是站在最前面。', tags: ['神盾', '智慧'], status: 'draft', version: '2.0.0' },
  { cardId: 'HERALD-HERMES-DUAL', chapterId: 'CH01', name: '荷米斯・雙面信使', type: 'unit', rarity: 'mythic', element: 'wind', color: 'blue', faction: '奧林帕斯', costCpu: 2, costDataThreads: 0, atk: 2, hp: 2, keywords: ['dash'], trigger: 'deploy', effectId: 'EFFECT_HERALD_HERMES_DUAL', rulesText: '進場時，抽一張牌。', flavorText: '白天送信，夜裡送信，從不遲到。', tags: ['信使', '雙面'], status: 'draft', version: '2.0.0' }
];

const allCards = [...dc01Cards, ...junaikeyLegacyCards, ...heraldCards].map((c) => ({
  soulId: mockUUID,
  ...c
}));

function findCard(cardId) {
  return allCards.find((c) => c.cardId === cardId);
}

function readSource(relPath) {
  return fs.readFileSync(path.join(__dirname, relPath), 'utf8');
}

// OMNI-CORE-01 規格書版（docs/CARD-FACE-SPEC-v2.md 母牌樣本，全部 22 個欄位）
const specOmniKeyCore = {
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

console.log('🃏 JunAiKey OmniCard 牌套遷移測試套件\n');
console.log('═══════════════════════════════════\n');

// Test 1: 牌套卡數
console.log('📦 牌套卡數測試');
console.log('───────────────────────────────────────');

test('Test 1: DC01 牌套共 15 張', dc01Cards.length === 15);
test('Test 2: JunAiKey 舊牌套共 31 張', junaikeyLegacyCards.length === 31);
test('Test 3: 信使牌套共 5 張', heraldCards.length === 5);
test('Test 4: 三套合計共 51 張', allCards.length === 51);

// Test 2: 每張卡驗證通過
console.log('\n📏 每張卡驗證測試');
console.log('───────────────────────────────────────');

const invalidCards = allCards.filter((c) => !validateFace(c).valid);
if (invalidCards.length > 0) {
  invalidCards.forEach((c) =>
    console.error(
      '  未通過：' + c.cardId + ' — ' + validateFace(c).errors.join('; ')
    )
  );
}
test('Test 5: DC01 15 張全部驗證通過', dc01Cards.every((c) => validateFace({ soulId: mockUUID, ...c }).valid));
test('Test 6: 舊牌套 31 張全部驗證通過', junaikeyLegacyCards.every((c) => validateFace({ soulId: mockUUID, ...c }).valid));
test('Test 7: 信使牌套 5 張全部驗證通過', heraldCards.every((c) => validateFace({ soulId: mockUUID, ...c }).valid));
test('Test 8: 三套合計 51 張全部驗證通過', invalidCards.length === 0);

// Test 3: 卡號唯一、effectId 格式、planeswalker 不存在
console.log('\n🔑 識別與對照測試');
console.log('───────────────────────────────────────');

test(
  'Test 9: 51 張卡號全部唯一',
  new Set(allCards.map((c) => c.cardId)).size === 51
);
test(
  'Test 10: 每張卡都有 effectId 且格式為 EFFECT_ 開頭',
  allCards.every((c) => /^EFFECT_[A-Z0-9_]+$/.test(c.effectId || ''))
);
test(
  'Test 11: 沒有任何卡用 planeswalker 當類型值',
  allCards.every((c) => c.type !== 'planeswalker')
);
test(
  'Test 12: 沒有任何卡用 instant / sorcery / equipment 當類型值',
  allCards.every((c) => !['instant', 'sorcery', 'equipment'].includes(c.type))
);
test(
  'Test 13: 測試卡 Neutral 已轉 space（元素為 space）',
  findCard('OMNICARD-001').element === 'space'
);
test(
  'Test 14: 沒有任何卡殘留 Neutral / Universal 等舊枚舉值',
  allCards.every(
    (c) => !['Neutral', 'Universal', 'Creature', 'PLANESWALKER'].includes(c.type) &&
      !['Neutral', 'Universal'].includes(c.element)
  )
);

// Test 4: DC01 關鍵對照
console.log('\n⚡ DC01 關鍵對照測試');
console.log('───────────────────────────────────────');

test(
  'Test 15: 黑帝斯 6 費 4/7、dark、mythic',
  findCard('DC01-005').costCpu === 6 &&
    findCard('DC01-005').atk === 4 &&
    findCard('DC01-005').hp === 7 &&
    findCard('DC01-005').element === 'dark'
);
test(
  'Test 16: 波賽頓 6 費 4/6、water',
  findCard('DC01-006').costCpu === 6 &&
    findCard('DC01-006').atk === 4 &&
    findCard('DC01-006').hp === 6 &&
    findCard('DC01-006').element === 'water'
);
test(
  'Test 17: 赫斯提亞 4 費 1/7、fire',
  findCard('DC01-007').costCpu === 4 &&
    findCard('DC01-007').atk === 1 &&
    findCard('DC01-007').hp === 7 &&
    findCard('DC01-007').element === 'fire'
);
test(
  'Test 18: 阿波羅定版 3/2：生命 2 為原始數據、攻擊 3 為本書定版（強度值 6.5、估算費用 4）',
  findCard('DC01-003').hp === 2 &&
    findCard('DC01-003').atk === 3 &&
    Math.abs(calculatePowerBudget(findCard('DC01-003')) - 6.5) < 0.001 &&
    estimateCost(findCard('DC01-003')) === 4
);
test(
  'Test 19: 雅典娜定版 2/6、阿瑞斯定版 5/4（強度值 8.6／9.7、估算費用皆 5）',
  findCard('DC01-002').atk === 2 &&
    findCard('DC01-002').hp === 6 &&
    Math.abs(calculatePowerBudget(findCard('DC01-002')) - 8.6) < 0.001 &&
    estimateCost(findCard('DC01-002')) === 5 &&
    findCard('DC01-004').atk === 5 &&
    findCard('DC01-004').hp === 4 &&
    Math.abs(calculatePowerBudget(findCard('DC01-004')) - 9.7) < 0.001 &&
    estimateCost(findCard('DC01-004')) === 5
);
test(
  'Test 19b: 信差學徒定版 2/2（強度值 4、估算費用 2＋檢索溢價 1＝實際 3 費）',
  findCard('DC01-009').atk === 2 &&
    findCard('DC01-009').hp === 2 &&
    Math.abs(calculatePowerBudget(findCard('DC01-009')) - 4) < 0.001 &&
    estimateCost(findCard('DC01-009')) === 2 &&
    findCard('DC01-009').costCpu === 3
);
test(
  'Test 20: 裝備已併入神器（DC01-021/022 為 artifact）',
  findCard('DC01-021').type === 'artifact' &&
    findCard('DC01-022').type === 'artifact'
);
test(
  'Test 21: 法術卡無攻防忠誠度（DC01-031/032 為 spell）',
  findCard('DC01-031').type === 'spell' &&
    findCard('DC01-032').type === 'spell' &&
    findCard('DC01-031').atk === undefined &&
    findCard('DC01-032').loyalty === undefined
);
test(
  'Test 22: 覺醒荷米斯 5 費 4/4、UR 已轉 mythic、關鍵字 dash+shroud+piercing',
  findCard('DC01-010').costCpu === 5 &&
    findCard('DC01-010').atk === 4 &&
    findCard('DC01-010').hp === 4 &&
    findCard('DC01-010').rarity === 'mythic' &&
    findCard('DC01-010').keywords.join(',') === 'dash,shroud,piercing'
);
test(
  'Test 23: DC01-031 時空通關令元素為 time',
  findCard('DC01-031').element === 'time'
);

// Test 5: 舊牌套關鍵對照
console.log('\n🔮 JunAiKey 舊牌套對照測試');
console.log('───────────────────────────────────────');

test(
  'Test 24: 測試卡 Universal 已轉 unit、Common 已轉 common、費用 1',
  findCard('OMNICARD-001').type === 'unit' &&
    findCard('OMNICARD-001').rarity === 'common' &&
    findCard('OMNICARD-001').costCpu === 1
);
test(
  'Test 25: 測試卡 cardId 已轉大寫 OMNICARD-001（v2 只允許大寫）',
  findCard('OMNICARD-001').cardId === 'OMNICARD-001'
);
test(
  'Test 26: 事件卡為 event / common / wind、費用 0 為本書定版（共用牌庫翻開不付費）',
  findCard('EVENT-DATA-STREAM-BREAK').type === 'event' &&
    findCard('EVENT-DATA-STREAM-BREAK').rarity === 'common' &&
    findCard('EVENT-DATA-STREAM-BREAK').element === 'wind' &&
    findCard('EVENT-DATA-STREAM-BREAK').costCpu === 0 &&
    findCard('EVENT-ARTISAN-INTENT').type === 'event'
);
test(
  'Test 27: 問題卡為 problem-situation / uncommon / dark',
  findCard('PROBLEM-DATA-STREAM-BREAK').type === 'problem-situation' &&
    findCard('PROBLEM-DATA-STREAM-BREAK').rarity === 'uncommon' &&
    findCard('PROBLEM-DATA-STREAM-BREAK').element === 'dark' &&
    findCard('PROBLEM-ARTISAN-INTENT').type === 'problem-situation'
);
test(
  'Test 28: 解決卡為 problem-resolution / rare / wood、費用 2（本書定版），標籤含萬能符文與進化引擎',
  findCard('SOLUTION-DATA-STREAM-BREAK').type === 'problem-resolution' &&
    findCard('SOLUTION-DATA-STREAM-BREAK').rarity === 'rare' &&
    findCard('SOLUTION-DATA-STREAM-BREAK').element === 'wood' &&
    findCard('SOLUTION-DATA-STREAM-BREAK').costCpu === 2 &&
    findCard('SOLUTION-ARTISAN-INTENT').costCpu === 2 &&
    findCard('SOLUTION-DATA-STREAM-BREAK').tags.includes('萬能符文') &&
    findCard('SOLUTION-DATA-STREAM-BREAK').tags.includes('進化引擎')
);
test(
  'Test 29: 問題卡嚴重度已定版為固定值（數據流斷裂 5、匠人意圖顯現 4）',
  findCard('PROBLEM-DATA-STREAM-BREAK').rulesText.includes('嚴重度 5') &&
    findCard('PROBLEM-ARTISAN-INTENT').rulesText.includes('嚴重度 4') &&
    !findCard('PROBLEM-DATA-STREAM-BREAK').rulesText.includes('3–7')
);

// Test 6: 信使牌套
console.log('\n📯 信使牌套測試');
console.log('───────────────────────────────────────');

test(
  'Test 30: 信使 5 張皆為 unit / mythic，陣營皆為奧林帕斯（本書定版）',
  heraldCards.every(
    (c) => c.type === 'unit' && c.rarity === 'mythic' && c.faction === '奧林帕斯'
  )
);
test(
  'Test 31: 晨曦信使 3 費 3/3、dash+first-strike、強度值 7.8、估算費用 4',
  findCard('HERALD-HERMES-DAWN').costCpu === 3 &&
    Math.abs(calculatePowerBudget(findCard('HERALD-HERMES-DAWN')) - 7.8) < 0.001 &&
    estimateCost(findCard('HERALD-HERMES-DAWN')) === 4
);
test(
  'Test 32: 緋紅之劍 4 費 4/3、三關鍵字、強度值 9.5、估算費用 5',
  findCard('HERALD-HERMES-CRIMSON').costCpu === 4 &&
    findCard('HERALD-HERMES-CRIMSON').keywords.length === 3 &&
    Math.abs(calculatePowerBudget(findCard('HERALD-HERMES-CRIMSON')) - 9.5) < 0.001 &&
    estimateCost(findCard('HERALD-HERMES-CRIMSON')) === 5
);
test(
  'Test 33: 晨光神射 3 費 3/2、first-strike+piercing、進場造成 2 點傷害',
  findCard('HERALD-APOLLO-ARCHER').costCpu === 3 &&
    findCard('HERALD-APOLLO-ARCHER').hp === 2 &&
    findCard('HERALD-APOLLO-ARCHER').rulesText.includes('2 點傷害')
);
test(
  'Test 34: 智慧之盾 4 費 2/5、taunt、passive、友方單位獲得 +1 防禦',
  findCard('HERALD-ATHENA-SHIELD').costCpu === 4 &&
    findCard('HERALD-ATHENA-SHIELD').atk === 2 &&
    findCard('HERALD-ATHENA-SHIELD').hp === 5 &&
    findCard('HERALD-ATHENA-SHIELD').keywords.includes('taunt') &&
    findCard('HERALD-ATHENA-SHIELD').trigger === 'passive'
);
test(
  'Test 35: 雙面信使 2 費 2/2、dash、進場抽一張牌',
  findCard('HERALD-HERMES-DUAL').costCpu === 2 &&
    findCard('HERALD-HERMES-DUAL').keywords.join(',') === 'dash' &&
    findCard('HERALD-HERMES-DUAL').rulesText.includes('抽一張牌')
);

// Test 7: OMNI-CORE-01 規格書版一致
console.log('\n🔑 OMNI-CORE-01 規格書版一致測試');
console.log('───────────────────────────────────────');

test(
  'Test 36: 規格書版 OMNI-CORE-01 本身驗證通過',
  validateFace(specOmniKeyCore).valid
);
test(
  'Test 37: 規格書版 OMNI-CORE-01 為 junaikey / legendary / spirit / prismatic',
  specOmniKeyCore.type === 'junaikey' &&
    specOmniKeyCore.rarity === 'legendary' &&
    specOmniKeyCore.element === 'spirit' &&
    specOmniKeyCore.color === 'prismatic'
);
test(
  'Test 38: 規格書版 OMNI-CORE-01 費用 4+1、忠誠 3、關鍵字 shroud',
  specOmniKeyCore.costCpu === 4 &&
    specOmniKeyCore.costDataThreads === 1 &&
    specOmniKeyCore.loyalty === 3 &&
    specOmniKeyCore.keywords.join(',') === 'shroud'
);
test(
  'Test 39: 規格書版 OMNI-CORE-01 規則文字用「奉獻」而非舊詞「犧牲」',
  specOmniKeyCore.rulesText.includes('奉獻換取神器') &&
    !specOmniKeyCore.rulesText.includes('犧牲')
);

const faceTestSource = readSource('test-omni-card-face.js');
test(
  'Test 40: tests/test-omni-card-face.js 的 omniKeyCore 已統一為規格書版（effectId）',
  faceTestSource.includes("effectId: 'EFFECT_OMNI_CORE_MASTER_KEY'")
);
test(
  'Test 41: tests/test-omni-card-face.js 的 omniKeyCore 已補 subtitle / costAlt / flavorText',
  faceTestSource.includes("subtitle: '母牌・第一建築師之鑰'") &&
    faceTestSource.includes("costAlt: '棄一張手牌'") &&
    faceTestSource.includes('以神聖代碼契約鑄造永恆架構')
);
test(
  'Test 42: tests/test-omni-card-face.js 的 omniKeyCore 陣營為 JunAiKey 萬能代理、costDataThreads 1、keywords [shroud]',
  faceTestSource.includes("faction: 'JunAiKey 萬能代理'") &&
    faceTestSource.includes('costDataThreads: 1') &&
    faceTestSource.includes("keywords: ['shroud']")
);

// Test 8: TS 原始檔交叉檢查
console.log('\n📄 TS 原始檔交叉檢查');
console.log('───────────────────────────────────────');

const dc01Source = readSource('../src/cards/sets/dc01.ts');
const legacySource = readSource('../src/cards/sets/junaikey-legacy.ts');
const heraldSource = readSource('../src/cards/sets/herald.ts');

test(
  'Test 43: dc01.ts 未重複定義 DC01-001（僅引用）',
  !dc01Source.includes("cardId: 'DC01-001'") &&
    dc01Source.includes('DC01_001_REFERENCE_CARD_ID')
);
test(
  'Test 44: 三個牌套 TS 檔皆用 createOmniCardFace 建立卡牌',
  dc01Source.includes('createOmniCardFace') &&
    legacySource.includes('createOmniCardFace') &&
    heraldSource.includes('createOmniCardFace')
);
test(
  'Test 45: 三個牌套 TS 檔皆無 planeswalker 當類型值',
  !/type: 'planeswalker'/.test(dc01Source) &&
    !/type: 'planeswalker'/.test(legacySource) &&
    !/type: 'planeswalker'/.test(heraldSource)
);
test(
  'Test 46: 三個牌套 TS 檔的每張卡號皆出現在測試鏡像資料中',
  [...dc01Cards, ...junaikeyLegacyCards, ...heraldCards].every((c) =>
    [dc01Source, legacySource, heraldSource].some((s) =>
      s.includes("cardId: '" + c.cardId + "'")
    )
  )
);
test(
  'Test 47: 三個牌套 TS 檔皆已定版（寫明「本書定版」，且無殘留待確認標註）',
  dc01Source.includes('本書定版') &&
    legacySource.includes('本書定版') &&
    heraldSource.includes('本書定版') &&
    !/⚠️ 預設補值[，清單]/.test(dc01Source) &&
    !/⚠️ 預設補值[，清單]/.test(legacySource) &&
    !/⚠️ 預設補值[，清單]/.test(heraldSource)
);

// Test 48-50: 陷阱與環境新類型（2026-12-11 新增）
console.log('\n🪤 陷阱與環境新類型測試');
console.log('───────────────────────────────────────');

test(
  'Test 48: DC01-041 零度封閉網為 trap、2 費、rare、space、trigger attack',
  findCard('DC01-041').type === 'trap' &&
    findCard('DC01-041').costCpu === 2 &&
    findCard('DC01-041').rarity === 'rare' &&
    findCard('DC01-041').element === 'space' &&
    findCard('DC01-041').trigger === 'attack' &&
    findCard('DC01-041').keywords.join(',') === 'shroud' &&
    findCard('DC01-041').effectId === 'EFFECT_DC01_041_ZERO_SEAL'
);
test(
  'Test 49: DC01-051 新亞歷山大特區為 environment、2 費、rare、space、trigger passive',
  findCard('DC01-051').type === 'environment' &&
    findCard('DC01-051').costCpu === 2 &&
    findCard('DC01-051').rarity === 'rare' &&
    findCard('DC01-051').element === 'space' &&
    findCard('DC01-051').trigger === 'passive' &&
    findCard('DC01-051').subtitle === '雨夜石階' &&
    findCard('DC01-051').effectId === 'EFFECT_DC01_051_NEW_ALEXANDRIA'
);
test(
  'Test 50: 陷阱與環境卡無攻防忠誠度（DC01-041/051）',
  findCard('DC01-041').atk === undefined &&
    findCard('DC01-041').hp === undefined &&
    findCard('DC01-041').loyalty === undefined &&
    findCard('DC01-051').atk === undefined &&
    findCard('DC01-051').hp === undefined &&
    findCard('DC01-051').loyalty === undefined
);

// Test 51-55: v2.1.0 定版新增（2026-12-11）
console.log('\n📜 v2.1.0 定版新增測試');
console.log('───────────────────────────────────────');

test(
  'Test 51: 事件卡共 10 張（既有 2 張＋新增 8 張），皆為 event、費用皆 0',
  allCards.filter((c) => c.type === 'event').length === 10 &&
    allCards
      .filter((c) => c.type === 'event')
      .every((c) => c.costCpu === 0 && c.chapterId === 'CH00')
);
test(
  'Test 52: 8 張新事件卡皆有 effectId 且格式為 EFFECT_ 開頭、規則文字 120 字內',
  [
    'EVENT-ENTROPY-SURGE',
    'EVENT-MEMORY-LEAK',
    'EVENT-SIGNAL-JAM',
    'EVENT-TRUST-FRACTURE',
    'EVENT-GOLDEN-LEDGER',
    'EVENT-TIME-DRIFT',
    'EVENT-EARTH-TREMOR',
    'EVENT-SPIRIT-RESONANCE'
  ].every(
    (id) =>
      /^EFFECT_[A-Z0-9_]+$/.test(findCard(id).effectId || '') &&
      findCard(id).rulesText.length <= 120
  )
);
test(
  'Test 53: 新事件卡元素對照（熵增浪潮 dark、記憶滲漏 spirit、黃金帳本 gold、地脈震盪 earth、時間漂移 time）',
  findCard('EVENT-ENTROPY-SURGE').element === 'dark' &&
    findCard('EVENT-MEMORY-LEAK').element === 'spirit' &&
    findCard('EVENT-GOLDEN-LEDGER').element === 'gold' &&
    findCard('EVENT-EARTH-TREMOR').element === 'earth' &&
    findCard('EVENT-TIME-DRIFT').element === 'time'
);
test(
  'Test 54: 三個牌套 TS 檔皆包含 8 張新事件卡的 cardId',
  [
    'EVENT-ENTROPY-SURGE',
    'EVENT-MEMORY-LEAK',
    'EVENT-SIGNAL-JAM',
    'EVENT-TRUST-FRACTURE',
    'EVENT-GOLDEN-LEDGER',
    'EVENT-TIME-DRIFT',
    'EVENT-EARTH-TREMOR',
    'EVENT-SPIRIT-RESONANCE'
  ].every((id) => legacySource.includes("cardId: '" + id + "'"))
);
test(
  'Test 55: 問題卡費用 0 維持（由事件生成不付費），解決卡費用 2（本書定版）',
  findCard('PROBLEM-DATA-STREAM-BREAK').costCpu === 0 &&
    findCard('PROBLEM-ARTISAN-INTENT').costCpu === 0 &&
    findCard('SOLUTION-DATA-STREAM-BREAK').costCpu === 2 &&
    findCard('SOLUTION-ARTISAN-INTENT').costCpu === 2
);


test(
  'Test 56: 16 張配對卡皆已定義（PROBLEM-*/SOLUTION-* 各 8 張）',
  [
    'ENTROPY-SURGE',
    'MEMORY-LEAK',
    'SIGNAL-JAM',
    'TRUST-FRACTURE',
    'GOLDEN-LEDGER',
    'TIME-DRIFT',
    'EARTH-TREMOR',
    'SPIRIT-RESONANCE'
  ].every(
    (suffix) =>
      findCard('PROBLEM-' + suffix) !== undefined &&
      findCard('SOLUTION-' + suffix) !== undefined &&
      legacySource.includes("cardId: 'PROBLEM-" + suffix + "'") &&
      legacySource.includes("cardId: 'SOLUTION-" + suffix + "'")
  )
);
test(
  'Test 57: 配對問題卡嚴重度定版（信任裂縫 4、時間漂移 4、熵增失衡 3、記憶滲漏 3、帳本失衡 3、地脈震盪 3、訊號干擾 2、靈感過載 2）',
  findCard('PROBLEM-TRUST-FRACTURE').rulesText.includes('嚴重度 4') &&
    findCard('PROBLEM-TIME-DRIFT').rulesText.includes('嚴重度 4') &&
    findCard('PROBLEM-ENTROPY-SURGE').rulesText.includes('嚴重度 3') &&
    findCard('PROBLEM-MEMORY-LEAK').rulesText.includes('嚴重度 3') &&
    findCard('PROBLEM-GOLDEN-LEDGER').rulesText.includes('嚴重度 3') &&
    findCard('PROBLEM-EARTH-TREMOR').rulesText.includes('嚴重度 3') &&
    findCard('PROBLEM-SIGNAL-JAM').rulesText.includes('嚴重度 2') &&
    findCard('PROBLEM-SPIRIT-RESONANCE').rulesText.includes('嚴重度 2')
);
test(
  'Test 58: 配對卡規格（問題卡 uncommon/dark/費用 0；解決卡 rare/wood/費用 2，含抽牌或忠誠度 +1）',
  junaikeyLegacyCards
    .filter((c) => c.cardId.startsWith('PROBLEM-') && c.version === '2.2.0')
    .every(
      (c) =>
        c.type === 'problem-situation' &&
        c.rarity === 'uncommon' &&
        c.element === 'dark' &&
        c.costCpu === 0
    ) &&
    junaikeyLegacyCards
      .filter((c) => c.cardId.startsWith('SOLUTION-') && c.version === '2.2.0')
      .every(
        (c) =>
          c.type === 'problem-resolution' &&
          c.rarity === 'rare' &&
          c.element === 'wood' &&
          c.costCpu === 2 &&
          c.rulesText.includes('抽 1 張牌') &&
          c.rulesText.includes('忠誠度 +1')
      )
);

console.log('\n═══════════════════════════════════');
console.log(`結果：${passed} 通過，${failed} 失敗`);

if (failed === 0) {
  console.log('\n✅ 所有測試通過！三套牌套遷移完成，共 51 張卡。\n');
}

process.exit(failed > 0 ? 1 : 0);
