/**
 * 🃏 JunAiKey 舊牌套 — 萬能卡牌牌面參數 v2 遷移檔
 *
 * 來源：DingJun1028/junaikey 倉庫 main 分支（HEAD dfb4f98，2026-12-11 讀取）
 * - junAiKeyCore.ts（倉庫根目錄）：具名測試卡 omnicard-001
 *   （此檔 import 的 ./data/models 在 main 不存在，是孤兒檔）
 * - src/omni-cosmic-universe/index.tsx：運行時生成的事件卡、問題卡模板、
 *   解決卡模板（CosmicGenerator / cosmicReducer / generateInitialEvents）
 * 遷移日期：2026-12-11
 * 規格：docs/CARD-FACE-SPEC-v2.md（src/cards/omni-card-face.ts）
 *
 * 轉換方式：
 * - 測試卡：B 系（src/tcg/web/models.ts）CardType.Universal → unit；
 *   Rarity.Common → common；Faction.Neutral（B 系以 Faction 欄位寫元素，
 *   Neutral 即無元素）→ space；genesisCost 1 → costCpu 1、costDataThreads 0。
 *   原始 cardId 'omnicard-001' 為小寫，v2 cardId 只允許大寫數字與連字號，
 *   轉為 'OMNICARD-001'。原始 keywords ['Test', 'Demo'] 不是 v2 關鍵字，
 *   轉為 tags ['測試', '演示']。
 * - 事件卡：C 系 CardType.EVENT → event；Rarity.COMMON → common；
 *   ElementColor 🌪 → wind。triggerCondition、detectedBy、relatedModule
 *   寫入 rulesText（v2 無對應欄位）；purpose 寫入 subtitle。
 * - 問題卡：C 系 PROBLEM → problem-situation；UNCOMMON → uncommon；
 *   ⚫ → dark。severity 原為運行時隨機 3–7，v2 無 severity 欄位；本書定版改為固定值
 *   寫入 rulesText（數據流斷裂 5、匠人意圖顯現 4）；impact PERFORMANCE 寫入 tags。
 * - 解決卡：C 系 SOLUTION → problem-resolution；RARE → rare；
 *   🟢 → wood。requiredResources 寫入 tags；executingAgents ['萬能代理']
 *   寫入 faction；entropyReduction = severity × 0.5 寫入 rulesText。
 * - 章節：舊牌套無章節概念，系統卡統一用 CH00（與 OMNI-CORE-01 相同）。
 * - AITableIntegration.test.tsx 的 mock 是上述事件／問題／解決卡的固定值版本，
 *   不單獨遷移。
 *
 * ■ 定版清單（2026-12-11，本書定版；原「⚠️ 預設補值」已全數裁決）：
 * - 測試卡：攻防 1/1 維持（強度值 2，估算費用 1＝實際 1 費；測試卡不須拉高體質）；
 *   faction「JunAiKey 萬能代理」定版。
 * - 事件卡：費用 0 維持——事件卡由共用事件牌庫翻開結算，不經手牌支付費用，
 *   0 費為機制正確值，非欠費；框色事件 blue、問題 black、解決 green 定版；
 *   faction 事件／問題「JunAiKey 萬能代理」定版，解決卡用 executingAgents
 *   來源值「萬能代理」。
 * - 問題卡：費用 0 維持——問題卡由事件生成置場，不經手牌支付費用；
 *   嚴重度改為固定值，不再隨機：數據流斷裂 5、匠人意圖顯現 4
 *   （原運行時隨機 3–7，取其中位數附近按事件衝擊定版）。
 * - 解決卡：費用 0 → 2（本書定版）。解決卡須從手牌打出，且萬能對局中解問題
 *   另獎勵抽 1 張牌；0 費免費解題＋抽牌過強，2 費為合理定價。
 * - 測試卡 genesisCost：建立時為 1，demo 流程隨後將其改為 2；
 *   本檔取建立時的 1 為費用。
 * - 新增事件卡（2026-12-11，本書定版）：共用事件牌庫補齊 10 張所需之 8 張
 *   新事件卡（EVENT-ENTROPY-SURGE、EVENT-MEMORY-LEAK、EVENT-SIGNAL-JAM、
 *   EVENT-TRUST-FRACTURE、EVENT-GOLDEN-LEDGER、EVENT-TIME-DRIFT、
 *   EVENT-EARTH-TREMOR、EVENT-SPIRIT-RESONANCE），皆為事件機制 0 費；
 *   其配對問題卡／解決卡待設計（見 docs/GAME-MODES.md 第三節）。
 *
 * 無法遷移（列入清單，不在本檔）：
 * - A 系 src/tcg/types/card.ts 的 CardType：Domain、Genesis、vanguard
 *   無 v2 對應類型（Domain／Genesis 非牌面類型，vanguard 未決議）。
 * - B 系 src/tcg/web/models.ts 的 Faction：13 值中僅 Neutral 有對照
 *   （→ space）；其餘陣營值是陣營而非元素，不轉元素。
 * - C 系 CardType 的 ARTIFACT、UNIT、PLANESWALKER：本倉庫內僅有類型定義，
 *   無對應卡牌實例；PLANESWALKER 另按決議一律改 junaikey。
 * - 12 陣營英雄名錄（genesis-scripture.html：Prisma、Crysta、Pyra、Sylfa、
 *   Aquare、Zephyr、Volta、Luxis、Terrax、Aurex、Umbrix、Aether）：
 *   無任何卡牌欄位（無費用、攻防、效果、稀有度），不可遷移。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';

// ────────────────────────────────────────
// 測試卡：omnicard-001 → OMNICARD-001
// 原始：cardNameTC 測試萬能卡牌 / Test OmniCard；Universal / Common /
// Neutral / genesisCost 1；effectText「這是一張測試卡牌。」；
// flavorText「用於演示終始矩陣整合。」；keywords ['Test', 'Demo']
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻防 1/1 維持，強度值 2、估算費用 1＝實際 1 費；faction「JunAiKey 萬能代理」定版。 */
export const legacyTestOmniCard = createOmniCardFace({
  cardId: 'OMNICARD-001',
  chapterId: 'CH00',
  name: '測試萬能卡牌',
  subtitle: 'Test OmniCard',
  type: 'unit',
  rarity: 'common',
  element: 'space',
  color: 'colorless',
  faction: 'JunAiKey 萬能代理',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 1,
  keywords: [],
  effectId: 'EFFECT_TEST_OMNICARD',
  rulesText: '這是一張測試卡牌。',
  flavorText: '用於演示終始矩陣整合。',
  tags: ['測試', '演示'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 事件卡：數據流斷裂
// 原始：EVENT / 🌪 / COMMON /「監測到資料流異常中斷」
// triggerCondition「外部API連續3週期無響應」；detectedBy 邊界感知器；
// relatedModule 萬能同步矩陣；purpose「保障數據管道完整性」
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 維持——事件卡由共用事件牌庫翻開結算，不經手牌支付費用；框色 blue、faction「JunAiKey 萬能代理」定版。 */
export const legacyEventDataStreamBreak = createOmniCardFace({
  cardId: 'EVENT-DATA-STREAM-BREAK',
  chapterId: 'CH00',
  name: '數據流斷裂',
  subtitle: '保障數據管道完整性',
  type: 'event',
  rarity: 'common',
  element: 'wind',
  color: 'blue',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_DATA_STREAM_BREAK',
  rulesText: '監測到資料流異常中斷；外部 API 連續 3 週期無響應（邊界感知器偵測，萬能同步矩陣）。',
  tags: ['事件', '監測', '資料流'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 事件卡：匠人意圖顯現
// 原始：EVENT / 🌪 / COMMON /「檢測到高層級創造指令」
// triggerCondition「第一建築師提交新專案」；detectedBy 邊界感知器；
// relatedModule 萬能接口協議；purpose「捕獲創世者意圖」
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 維持——事件卡由共用事件牌庫翻開結算，不經手牌支付費用；框色 blue、faction「JunAiKey 萬能代理」定版。 */
export const legacyEventArtisanIntent = createOmniCardFace({
  cardId: 'EVENT-ARTISAN-INTENT',
  chapterId: 'CH00',
  name: '匠人意圖顯現',
  subtitle: '捕獲創世者意圖',
  type: 'event',
  rarity: 'common',
  element: 'wind',
  color: 'blue',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_ARTISAN_INTENT',
  rulesText: '檢測到高層級創造指令；第一建築師提交新專案（邊界感知器偵測，萬能接口協議）。',
  tags: ['事件', '監測', '創造'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 問題卡模板 → 問題卡：診斷: 數據流斷裂
// 原始：PROBLEM / ⚫ / UNCOMMON / 名稱「診斷: <事件名>」
// description「由"<事件名>"引發的系統失衡」；severity 隨機 3–7；
// impact PERFORMANCE；causeAnalysis「監控系統檢測到...」
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 維持——問題卡由事件生成置場，不經手牌支付費用；框色 black、faction「JunAiKey 萬能代理」定版。severity 改為固定值寫入規則文字（數據流斷裂 5、匠人意圖顯現 4），不再隨機。 */
export const legacyProblemDataStreamBreak = createOmniCardFace({
  cardId: 'PROBLEM-DATA-STREAM-BREAK',
  chapterId: 'CH00',
  name: '診斷: 數據流斷裂',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_DATA_STREAM',
  rulesText: '由「數據流斷裂」引發的系統失衡；影響效能，嚴重度 5。',
  tags: ['問題', '診斷', '效能'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// 問題卡模板 → 問題卡：診斷: 匠人意圖顯現
// 原始：PROBLEM / ⚫ / UNCOMMON / 名稱「診斷: <事件名>」
// severity 隨機 3–7；impact PERFORMANCE
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 維持——問題卡由事件生成置場，不經手牌支付費用；框色 black、faction「JunAiKey 萬能代理」定版。severity 改為固定值寫入規則文字（數據流斷裂 5、匠人意圖顯現 4），不再隨機。 */
export const legacyProblemArtisanIntent = createOmniCardFace({
  cardId: 'PROBLEM-ARTISAN-INTENT',
  chapterId: 'CH00',
  name: '診斷: 匠人意圖顯現',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_ARTISAN_INTENT',
  rulesText: '由「匠人意圖顯現」引發的系統失衡；影響效能，嚴重度 4。',
  tags: ['問題', '診斷', '效能'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// 解決卡模板 → 解決卡：解決: 數據流斷裂
// 原始：SOLUTION / 🟢 / RARE / 名稱「解決: <問題名>」
// requiredResources ['萬能符文', '進化引擎']；executingAgents ['萬能代理']；
// entropyReduction = severity × 0.5
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 → 2——解決卡須從手牌打出，且解問題另獎勵抽 1 張牌，0 費過強；框色 green 定版。faction「萬能代理」取自 executingAgents。 */
export const legacySolutionDataStreamBreak = createOmniCardFace({
  cardId: 'SOLUTION-DATA-STREAM-BREAK',
  chapterId: 'CH00',
  name: '解決: 數據流斷裂',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_DATA_STREAM',
  rulesText: '以萬能符文與進化引擎修復；萬能代理執行，預期熵減為嚴重度 × 0.5。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// 解決卡模板 → 解決卡：解決: 匠人意圖顯現
// 原始：SOLUTION / 🟢 / RARE / 名稱「解決: <問題名>」
// requiredResources ['萬能符文', '進化引擎']；executingAgents ['萬能代理']；
// entropyReduction = severity × 0.5
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：費用 0 → 2——解決卡須從手牌打出，且解問題另獎勵抽 1 張牌，0 費過強；框色 green 定版。faction「萬能代理」取自 executingAgents。 */
export const legacySolutionArtisanIntent = createOmniCardFace({
  cardId: 'SOLUTION-ARTISAN-INTENT',
  chapterId: 'CH00',
  name: '解決: 匠人意圖顯現',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_ARTISAN_INTENT',
  rulesText: '以萬能符文與進化引擎修復匠人意圖顯現之失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// 新增事件卡（2026-12-11，本書定版）：共用事件牌庫補齊 10 張
// 皆為 event / CH00 / JunAiKey 萬能代理 / 費用 0（共用牌庫翻開結算，不支付費用）。
// 配對問題卡／解決卡已於 2026-12-11 核准補齊（見下節與 docs/GAME-MODES.md 第三節）。
// ────────────────────────────────────────

/** 本書定版：熵增浪潮，dark／black；全場削弱事件。 */
export const legacyEventEntropySurge = createOmniCardFace({
  cardId: 'EVENT-ENTROPY-SURGE',
  chapterId: 'CH00',
  name: '熵增浪潮',
  type: 'event',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_ENTROPY_SURGE',
  rulesText: '熵值驟升：全場單位防禦 -1 直到回合結束。',
  tags: ['事件', '熵增', '削弱'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：記憶滲漏，spirit／prismatic；雙方棄牌事件。 */
export const legacyEventMemoryLeak = createOmniCardFace({
  cardId: 'EVENT-MEMORY-LEAK',
  chapterId: 'CH00',
  name: '記憶滲漏',
  type: 'event',
  rarity: 'uncommon',
  element: 'spirit',
  color: 'prismatic',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_MEMORY_LEAK',
  rulesText: '記憶滲漏：雙方各棄 1 張手牌。',
  tags: ['事件', '記憶', '棄牌'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：訊號干擾，thunder／red；速攻封鎖事件。 */
export const legacyEventSignalJam = createOmniCardFace({
  cardId: 'EVENT-SIGNAL-JAM',
  chapterId: 'CH00',
  name: '訊號干擾',
  type: 'event',
  rarity: 'common',
  element: 'thunder',
  color: 'red',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_SIGNAL_JAM',
  rulesText: '訊號干擾：直到下回合開始，所有單位失去速攻。',
  tags: ['事件', '干擾', '速攻'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：信任裂縫，dark／black；忠誠度削弱事件。 */
export const legacyEventTrustFracture = createOmniCardFace({
  cardId: 'EVENT-TRUST-FRACTURE',
  chapterId: 'CH00',
  name: '信任裂縫',
  type: 'event',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_TRUST_FRACTURE',
  rulesText: '信任裂縫：雙方 JunAiKey 忠誠度各 -1。',
  tags: ['事件', '信任', '忠誠度'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：黃金帳本顯現，gold／golden；抽牌兼失衡事件。 */
export const legacyEventGoldenLedger = createOmniCardFace({
  cardId: 'EVENT-GOLDEN-LEDGER',
  chapterId: 'CH00',
  name: '黃金帳本顯現',
  type: 'event',
  rarity: 'rare',
  element: 'gold',
  color: 'golden',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_GOLDEN_LEDGER',
  rulesText: '黃金帳本顯現：雙方各抽 1 張牌；雙方主將各失去 2 點生命。',
  tags: ['事件', '帳本', '抽牌'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：時間漂移，time／blue；能量壓縮事件。 */
export const legacyEventTimeDrift = createOmniCardFace({
  cardId: 'EVENT-TIME-DRIFT',
  chapterId: 'CH00',
  name: '時間漂移',
  type: 'event',
  rarity: 'uncommon',
  element: 'time',
  color: 'blue',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_TIME_DRIFT',
  rulesText: '時間漂移：回合玩家本回合運算點上限 -1（最低 1）。',
  tags: ['事件', '時間', '能量'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：地脈震盪，earth／red；全場傷害事件。 */
export const legacyEventEarthTremor = createOmniCardFace({
  cardId: 'EVENT-EARTH-TREMOR',
  chapterId: 'CH00',
  name: '地脈震盪',
  type: 'event',
  rarity: 'common',
  element: 'earth',
  color: 'red',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_EARTH_TREMOR',
  rulesText: '地脈震盪：全場單位各受到 1 點傷害。',
  tags: ['事件', '地脈', '傷害'],
  status: 'draft',
  version: '2.1.0'
});

/** 本書定版：靈感共鳴，spirit／prismatic；回復兼補牌事件。 */
export const legacyEventSpiritResonance = createOmniCardFace({
  cardId: 'EVENT-SPIRIT-RESONANCE',
  chapterId: 'CH00',
  name: '靈感共鳴',
  type: 'event',
  rarity: 'rare',
  element: 'spirit',
  color: 'prismatic',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_EVENT_SPIRIT_RESONANCE',
  rulesText: '靈感共鳴：雙方主將各回復 3 點生命；回合玩家抽 1 張牌。',
  tags: ['事件', '靈感', '回復'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// 配對問題卡／解決卡（2026-12-11 核准）：8 張新事件各配一對
// 問題卡：problem-situation / uncommon / dark / black / 費用 0，嚴重度固定值寫入規則文字。
// 解決卡：problem-resolution / rare / wood / green / 費用 2，解題者抽 1 張牌；
// 場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1 代替抽牌。
// ────────────────────────────────────────

/** 配對問題卡：診斷: 熵增失衡，嚴重度 3；由事件「熵增浪潮」生成置場。 */
export const legacyProblemEntropySurge = createOmniCardFace({
  cardId: 'PROBLEM-ENTROPY-SURGE',
  chapterId: 'CH00',
  name: '診斷: 熵增失衡',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_ENTROPY_SURGE',
  rulesText: '由「熵增浪潮」引發的系統失衡；影響效能，嚴重度 3。',
  tags: ['問題', '診斷', '熵增'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 熵增失衡，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionEntropySurge = createOmniCardFace({
  cardId: 'SOLUTION-ENTROPY-SURGE',
  chapterId: 'CH00',
  name: '解決: 熵增失衡',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_ENTROPY_SURGE',
  rulesText:
    '以萬能符文與進化引擎修復熵增失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 記憶滲漏，嚴重度 3；由事件「記憶滲漏」生成置場。 */
export const legacyProblemMemoryLeak = createOmniCardFace({
  cardId: 'PROBLEM-MEMORY-LEAK',
  chapterId: 'CH00',
  name: '診斷: 記憶滲漏',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_MEMORY_LEAK',
  rulesText: '由「記憶滲漏」引發的系統失衡；影響效能，嚴重度 3。',
  tags: ['問題', '診斷', '記憶'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 記憶滲漏，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionMemoryLeak = createOmniCardFace({
  cardId: 'SOLUTION-MEMORY-LEAK',
  chapterId: 'CH00',
  name: '解決: 記憶滲漏',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_MEMORY_LEAK',
  rulesText:
    '以萬能符文與進化引擎修復記憶滲漏；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 訊號干擾，嚴重度 2；由事件「訊號干擾」生成置場。 */
export const legacyProblemSignalJam = createOmniCardFace({
  cardId: 'PROBLEM-SIGNAL-JAM',
  chapterId: 'CH00',
  name: '診斷: 訊號干擾',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_SIGNAL_JAM',
  rulesText: '由「訊號干擾」引發的系統失衡；影響效能，嚴重度 2。',
  tags: ['問題', '診斷', '干擾'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 訊號干擾，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionSignalJam = createOmniCardFace({
  cardId: 'SOLUTION-SIGNAL-JAM',
  chapterId: 'CH00',
  name: '解決: 訊號干擾',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_SIGNAL_JAM',
  rulesText:
    '以萬能符文與進化引擎修復訊號干擾；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 信任裂縫，嚴重度 4；由事件「信任裂縫」生成置場。 */
export const legacyProblemTrustFracture = createOmniCardFace({
  cardId: 'PROBLEM-TRUST-FRACTURE',
  chapterId: 'CH00',
  name: '診斷: 信任裂縫',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_TRUST_FRACTURE',
  rulesText: '由「信任裂縫」引發的系統失衡；影響效能，嚴重度 4。',
  tags: ['問題', '診斷', '信任'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 信任裂縫，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionTrustFracture = createOmniCardFace({
  cardId: 'SOLUTION-TRUST-FRACTURE',
  chapterId: 'CH00',
  name: '解決: 信任裂縫',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_TRUST_FRACTURE',
  rulesText:
    '以萬能符文與進化引擎修復信任裂縫；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 帳本失衡，嚴重度 3；由事件「黃金帳本顯現」生成置場。 */
export const legacyProblemGoldenLedger = createOmniCardFace({
  cardId: 'PROBLEM-GOLDEN-LEDGER',
  chapterId: 'CH00',
  name: '診斷: 帳本失衡',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_GOLDEN_LEDGER',
  rulesText: '由「黃金帳本顯現」引發的系統失衡；影響效能，嚴重度 3。',
  tags: ['問題', '診斷', '帳本'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 帳本失衡，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionGoldenLedger = createOmniCardFace({
  cardId: 'SOLUTION-GOLDEN-LEDGER',
  chapterId: 'CH00',
  name: '解決: 帳本失衡',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_GOLDEN_LEDGER',
  rulesText:
    '以萬能符文與進化引擎修復帳本失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 時間漂移，嚴重度 4；由事件「時間漂移」生成置場。 */
export const legacyProblemTimeDrift = createOmniCardFace({
  cardId: 'PROBLEM-TIME-DRIFT',
  chapterId: 'CH00',
  name: '診斷: 時間漂移',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_TIME_DRIFT',
  rulesText: '由「時間漂移」引發的系統失衡；影響效能，嚴重度 4。',
  tags: ['問題', '診斷', '時間'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 時間漂移，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionTimeDrift = createOmniCardFace({
  cardId: 'SOLUTION-TIME-DRIFT',
  chapterId: 'CH00',
  name: '解決: 時間漂移',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_TIME_DRIFT',
  rulesText:
    '以萬能符文與進化引擎修復時間漂移；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 地脈震盪，嚴重度 3；由事件「地脈震盪」生成置場。 */
export const legacyProblemEarthTremor = createOmniCardFace({
  cardId: 'PROBLEM-EARTH-TREMOR',
  chapterId: 'CH00',
  name: '診斷: 地脈震盪',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_EARTH_TREMOR',
  rulesText: '由「地脈震盪」引發的系統失衡；影響效能，嚴重度 3。',
  tags: ['問題', '診斷', '地脈'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 地脈震盪，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionEarthTremor = createOmniCardFace({
  cardId: 'SOLUTION-EARTH-TREMOR',
  chapterId: 'CH00',
  name: '解決: 地脈震盪',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_EARTH_TREMOR',
  rulesText:
    '以萬能符文與進化引擎修復地脈震盪；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對問題卡：診斷: 靈感過載，嚴重度 2；由事件「靈感共鳴」生成置場。 */
export const legacyProblemSpiritResonance = createOmniCardFace({
  cardId: 'PROBLEM-SPIRIT-RESONANCE',
  chapterId: 'CH00',
  name: '診斷: 靈感過載',
  type: 'problem-situation',
  rarity: 'uncommon',
  element: 'dark',
  color: 'black',
  faction: 'JunAiKey 萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_PROBLEM_DIAGNOSIS_SPIRIT_RESONANCE',
  rulesText: '由「靈感共鳴」引發的系統失衡；影響效能，嚴重度 2。',
  tags: ['問題', '診斷', '靈感'],
  status: 'draft',
  version: '2.2.0'
});

/** 配對解決卡：解決: 靈感過載，費用 2；解題者抽 1 張牌，或己方 JunAiKey 忠誠度 +1。 */
export const legacySolutionSpiritResonance = createOmniCardFace({
  cardId: 'SOLUTION-SPIRIT-RESONANCE',
  chapterId: 'CH00',
  name: '解決: 靈感過載',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_SPIRIT_RESONANCE',
  rulesText:
    '以萬能符文與進化引擎修復靈感過載；萬能代理執行，預期熵減為嚴重度 × 0.5。解題者抽 1 張牌；場上有己方 JunAiKey 卡時，可改為該卡忠誠度 +1。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.2.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const junaikeyLegacyCards: OmniCardFace[] = [
  legacyTestOmniCard,
  legacyEventDataStreamBreak,
  legacyEventArtisanIntent,
  legacyProblemDataStreamBreak,
  legacyProblemArtisanIntent,
  legacySolutionDataStreamBreak,
  legacySolutionArtisanIntent,
  legacyEventEntropySurge,
  legacyEventMemoryLeak,
  legacyEventSignalJam,
  legacyEventTrustFracture,
  legacyEventGoldenLedger,
  legacyEventTimeDrift,
  legacyEventEarthTremor,
  legacyEventSpiritResonance,
  legacyProblemEntropySurge,
  legacySolutionEntropySurge,
  legacyProblemMemoryLeak,
  legacySolutionMemoryLeak,
  legacyProblemSignalJam,
  legacySolutionSignalJam,
  legacyProblemTrustFracture,
  legacySolutionTrustFracture,
  legacyProblemGoldenLedger,
  legacySolutionGoldenLedger,
  legacyProblemTimeDrift,
  legacySolutionTimeDrift,
  legacyProblemEarthTremor,
  legacySolutionEarthTremor,
  legacyProblemSpiritResonance,
  legacySolutionSpiritResonance
];

console.log(`✅ JunAiKey 舊牌套已載入：${junaikeyLegacyCards.length} 張`);
