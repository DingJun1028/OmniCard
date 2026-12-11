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
 *   ⚫ → dark。severity 為運行時隨機 3–7，v2 無 severity 欄位，
 *   數值區間寫入 rulesText；impact PERFORMANCE 寫入 tags。
 * - 解決卡：C 系 SOLUTION → problem-resolution；RARE → rare；
 *   🟢 → wood。requiredResources 寫入 tags；executingAgents ['萬能代理']
 *   寫入 faction；entropyReduction = severity × 0.5 寫入 rulesText。
 * - 章節：舊牌套無章節概念，系統卡統一用 CH00（與 OMNI-CORE-01 相同）。
 * - AITableIntegration.test.tsx 的 mock 是上述事件／問題／解決卡的固定值版本，
 *   不單獨遷移。
 *
 * ⚠️ 預設補值清單（待使用者確認，絕非原始數據）：
 * - 測試卡：單位卡必填攻防，原始檔案未載，補 1/1；faction 原始檔案未載，
 *   補「JunAiKey 萬能代理」。
 * - 全部事件／問題／解決卡：原始檔案無費用，costCpu 補 0；框色原始檔案
 *   僅有元素 emoji，無框色，事件補 blue、問題補 black、解決補 green；
 *   faction 原始檔案未載，事件／問題補「JunAiKey 萬能代理」，
 *   解決卡用 executingAgents 來源值「萬能代理」。
 * - 測試卡 genesisCost：建立時為 1，demo 流程隨後將其改為 2；
 *   本檔取建立時的 1 為費用。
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

/** ⚠️ 預設補值，待使用者確認：攻防原始檔案未載，補 1/1；faction 原始檔案未載，補「JunAiKey 萬能代理」。 */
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

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 blue、faction「JunAiKey 萬能代理」為補值。 */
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

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 blue、faction「JunAiKey 萬能代理」為補值。 */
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

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 black、faction「JunAiKey 萬能代理」為補值。severity 為運行時隨機值，v2 無此欄位，區間寫入規則文字。 */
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
  rulesText: '由「數據流斷裂」引發的系統失衡；影響效能，嚴重度 3–7（來源為隨機值，待使用者確認）。',
  tags: ['問題', '診斷', '效能'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 問題卡模板 → 問題卡：診斷: 匠人意圖顯現
// 原始：PROBLEM / ⚫ / UNCOMMON / 名稱「診斷: <事件名>」
// severity 隨機 3–7；impact PERFORMANCE
// ────────────────────────────────────────

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 black、faction「JunAiKey 萬能代理」為補值。severity 為運行時隨機值，v2 無此欄位，區間寫入規則文字。 */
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
  rulesText: '由「匠人意圖顯現」引發的系統失衡；影響效能，嚴重度 3–7（來源為隨機值，待使用者確認）。',
  tags: ['問題', '診斷', '效能'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 解決卡模板 → 解決卡：解決: 數據流斷裂
// 原始：SOLUTION / 🟢 / RARE / 名稱「解決: <問題名>」
// requiredResources ['萬能符文', '進化引擎']；executingAgents ['萬能代理']；
// entropyReduction = severity × 0.5
// ────────────────────────────────────────

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 green 為補值。faction「萬能代理」取自 executingAgents。 */
export const legacySolutionDataStreamBreak = createOmniCardFace({
  cardId: 'SOLUTION-DATA-STREAM-BREAK',
  chapterId: 'CH00',
  name: '解決: 數據流斷裂',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_DATA_STREAM',
  rulesText: '以萬能符文與進化引擎修復；萬能代理執行，預期熵減為嚴重度 × 0.5。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 解決卡模板 → 解決卡：解決: 匠人意圖顯現
// 原始：SOLUTION / 🟢 / RARE / 名稱「解決: <問題名>」
// requiredResources ['萬能符文', '進化引擎']；executingAgents ['萬能代理']；
// entropyReduction = severity × 0.5
// ────────────────────────────────────────

/** ⚠️ 預設補值，待使用者確認：原始檔案無費用，costCpu 補 0；框色 green 為補值。faction「萬能代理」取自 executingAgents。 */
export const legacySolutionArtisanIntent = createOmniCardFace({
  cardId: 'SOLUTION-ARTISAN-INTENT',
  chapterId: 'CH00',
  name: '解決: 匠人意圖顯現',
  type: 'problem-resolution',
  rarity: 'rare',
  element: 'wood',
  color: 'green',
  faction: '萬能代理',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SOLUTION_REPAIR_ARTISAN_INTENT',
  rulesText: '以萬能符文與進化引擎修復匠人意圖顯現之失衡；萬能代理執行，預期熵減為嚴重度 × 0.5。',
  tags: ['解決', '修復', '萬能符文', '進化引擎'],
  status: 'draft',
  version: '2.0.0'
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
  legacySolutionArtisanIntent
];

console.log(`✅ JunAiKey 舊牌套已載入：${junaikeyLegacyCards.length} 張`);
