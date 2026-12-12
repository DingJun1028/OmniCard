/**
 * 🃏 信使牌套（Herald）— 萬能卡牌牌面參數 v2 新卡
 *
 * 來源：2026-12-11 新做 5 張卡（皆已按 v2 參數定義）
 * 卡圖：~/workspace/imagine_media/
 * - media-generation-female-hermes-0-96cc041f-83c2-4ecd-a550-1f72940a42f8.webp
 *   ／ media-generation-omnicard-female-hermes-0-6631980f-7169-45ae-933f-e45f1548e096.webp
 *   （荷米斯・晨曦信使）
 * - media-generation-omnicard-hermes-crimson-sword-0-de2cfb1a-d0df-4534-8349-3820921a6aa5.webp
 *   （荷米斯・緋紅之劍）
 * - media-generation-omnicard-apollo-archer-0-b384250b-eccb-4216-bde0-a530375b81c9.webp
 *   （阿波羅・晨光神射）
 * - media-generation-omnicard-athena-shield-0-1be5ef12-5ec9-4179-b39a-dec5c0f392ba.webp
 *   （雅典娜・智慧之盾）
 * - media-generation-omnicard-hermes-dual-0-d7a39131-f651-415d-8538-10d4c3e1a562.webp
 *   （荷米斯・雙面信使）
 * 遷移日期：2026-12-11
 * 規格：docs/CARD-FACE-SPEC-v2.md（src/cards/omni-card-face.ts）
 *
 * 轉換方式：5 張卡皆已按 v2 參數定義，直接寫入，僅補以下兩項：
 * - faction：原始定義沒有，統一用「奧林帕斯」，本書定版（2026-12-11）。
 * - cardId：原始定義沒有編號，新編 HERALD-*（v2 編號格式）。
 *
 * 強度值（atk + hp + 關鍵字權重）與估算費用 ceil(強度值 / 2)：
 * - 晨曦信使：3 + 3 + 1.0 + 0.8 = 7.8，估算 4，實際定價 3 費。
 * - 緋紅之劍：4 + 3 + 1.0 + 0.8 + 0.7 = 9.5，估算 5，實際定價 4 費。
 * - 晨光神射：3 + 2 + 0.8 + 0.7 = 6.5，估算 4，實際定價 3 費。
 * - 智慧之盾：2 + 5 + 0.6 = 7.6，估算 4，實際定價 4 費。
 * - 雙面信使：2 + 2 + 1.0 = 5.0，估算 3，實際定價 2 費。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';

/** faction「奧林帕斯」為本書定版（2026-12-11）：5 張新卡原始定義無陣營，統一用「奧林帕斯」。 */

// ────────────────────────────────────────
// 荷米斯・晨曦信使
// unit / mythic / wind / blue / 3 費 / 3/3 / dash + first-strike / deploy
// 進場時檢視對手手牌。
// ────────────────────────────────────────

export const heraldHermesDawn = createOmniCardFace({
  cardId: 'HERALD-HERMES-DAWN',
  chapterId: 'CH01',
  name: '荷米斯・晨曦信使',
  type: 'unit',
  rarity: 'mythic',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 3,
  costDataThreads: 0,
  atk: 3,
  hp: 3,
  keywords: ['dash', 'first-strike'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERALD_HERMES_DAWN',
  rulesText: '進場時，檢視對手手牌。',
  flavorText: '信使所到之處，黎明隨之而來。',
  tags: ['信使', '晨曦'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 荷米斯・緋紅之劍
// unit / mythic / wind / blue / 4 費 / 4/3 / dash + first-strike + piercing / deploy
// 進場對目標單位造成 1 點傷害。
// ────────────────────────────────────────

export const heraldHermesCrimsonSword = createOmniCardFace({
  cardId: 'HERALD-HERMES-CRIMSON',
  chapterId: 'CH01',
  name: '荷米斯・緋紅之劍',
  type: 'unit',
  rarity: 'mythic',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 4,
  costDataThreads: 0,
  atk: 4,
  hp: 3,
  keywords: ['dash', 'first-strike', 'piercing'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERALD_HERMES_CRIMSON_SWORD',
  rulesText: '進場時，對目標單位造成 1 點傷害。',
  flavorText: '劍鋒所指之處，即是審判降臨之地。',
  tags: ['信使', '緋紅'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 阿波羅・晨光神射
// unit / mythic / light / golden / 3 費 / 3/2 / first-strike + piercing / deploy
// 進場對目標單位造成 2 點傷害。
// ────────────────────────────────────────

export const heraldApolloArcher = createOmniCardFace({
  cardId: 'HERALD-APOLLO-ARCHER',
  chapterId: 'CH01',
  name: '阿波羅・晨光神射',
  type: 'unit',
  rarity: 'mythic',
  element: 'light',
  color: 'golden',
  faction: '奧林帕斯',
  costCpu: 3,
  costDataThreads: 0,
  atk: 3,
  hp: 2,
  keywords: ['first-strike', 'piercing'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERALD_APOLLO_ARCHER',
  rulesText: '進場時，對目標單位造成 2 點傷害。',
  flavorText: '一箭穿雲，晨光隨之而至。',
  tags: ['神射', '晨光'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 雅典娜・智慧之盾
// unit / mythic / light / blue / 4 費 / 2/5 / taunt / passive
// 友方單位獲得 +1 防禦。
// ────────────────────────────────────────

export const heraldAthenaShield = createOmniCardFace({
  cardId: 'HERALD-ATHENA-SHIELD',
  chapterId: 'CH01',
  name: '雅典娜・智慧之盾',
  type: 'unit',
  rarity: 'mythic',
  element: 'light',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 4,
  costDataThreads: 0,
  atk: 2,
  hp: 5,
  keywords: ['taunt'],
  trigger: 'passive',
  effectId: 'EFFECT_HERALD_ATHENA_SHIELD',
  rulesText: '友方單位獲得 +1 防禦。',
  flavorText: '智慧不是迴避戰鬥，而是站在最前面。',
  tags: ['神盾', '智慧'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 荷米斯・雙面信使
// unit / mythic / wind / blue / 2 費 / 2/2 / dash / deploy
// 進場時抽一張牌。
// ────────────────────────────────────────

export const heraldHermesDual = createOmniCardFace({
  cardId: 'HERALD-HERMES-DUAL',
  chapterId: 'CH01',
  name: '荷米斯・雙面信使',
  type: 'unit',
  rarity: 'mythic',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 2,
  costDataThreads: 0,
  atk: 2,
  hp: 2,
  keywords: ['dash'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERALD_HERMES_DUAL',
  rulesText: '進場時，抽一張牌。',
  flavorText: '白天送信，夜裡送信，從不遲到。',
  tags: ['信使', '雙面'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const heraldCards: OmniCardFace[] = [
  heraldHermesDawn,
  heraldHermesCrimsonSword,
  heraldApolloArcher,
  heraldAthenaShield,
  heraldHermesDual
];

console.log(`✅ 信使牌套（Herald）已載入：${heraldCards.length} 張`);
