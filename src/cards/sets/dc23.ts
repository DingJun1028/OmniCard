/**
 * 🃏 DC23「鋼心鍛廳 · Forgeheart」牌套 — vibe 分支移植（trial / legacy）
 *
 * 來源：分支 `vibe/dc23-forgeheart-d8d095` 的 `game/src/dc23-cards.ts`
 * （舊格式 OmniCardDef：cardId / name / cost / color / rarity / category / choices）。
 * 移植日期：2026-12-12。規格：src/cards/omni-card-face.ts（牌面 v2）、
 * docs/CARD-AUTHORING-RULES.md；對照表與裁決見 docs/VIBE-MIGRATION.md。
 *
 * 狀態：status 'draft' + tags 'trial' / 'vibe-legacy'，未進正式卡池統計，
 * 待平衡審核與關鍵字（ingot 鋼錠、temper 回火、forge 鍛打）引擎支援後再轉正。
 * 單位卡 atk/hp 為移植補值（舊格式無攻防），見 VIBE-MIGRATION.md。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';


// ────────────────────────────────────────
// 鋼刃凝錠（DC23-001）
// 舊格式：單位 / 普通 / 1 費 / 框色 綠；effect DSL：ingot:2 / damage:2
// ────────────────────────────────────────

export const dc23Card001 = createOmniCardFace({
  cardId: 'DC23-001',
  chapterId: 'CH23',
  name: '鋼刃凝錠',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'unit',
  rarity: 'common',
  element: 'gold',
  color: 'green',
  faction: '鋼心鍛廳',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC23_001',
  rulesText: '選擇一：鋼錠凝結：累積 2 層鋼錠；選擇二：鋼刃斬擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 回火暖泉（DC23-002）
// 舊格式：法術 / 普通 / 2 費 / 框色 藍；effect DSL：temper:3 / heal:2
// ────────────────────────────────────────

export const dc23Card002 = createOmniCardFace({
  cardId: 'DC23-002',
  chapterId: 'CH23',
  name: '回火暖泉',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'spell',
  rarity: 'common',
  element: 'gold',
  color: 'blue',
  faction: '鋼心鍛廳',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_002',
  rulesText: '選擇一：回火湧動：累積 3 層回火；選擇二：回火沐浴：回復 2 生命。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 爐幕垂天（DC23-003）
// 舊格式：法術 / 普通 / 2 費 / 框色 紫；effect DSL：ingot:3 / draw:1
// ────────────────────────────────────────

export const dc23Card003 = createOmniCardFace({
  cardId: 'DC23-003',
  chapterId: 'CH23',
  name: '爐幕垂天',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'spell',
  rarity: 'common',
  element: 'gold',
  color: 'prismatic',
  faction: '鋼心鍛廳',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_003',
  rulesText: '選擇一：爐幕垂落：累積 3 層鋼錠；選擇二：爐幕視野：抽 1 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 鋼痕灼骨（DC23-004）
// 舊格式：單位 / 稀有 / 3 費 / 框色 黃；effect DSL：ingot:4 / damage:2
// ────────────────────────────────────────

export const dc23Card004 = createOmniCardFace({
  cardId: 'DC23-004',
  chapterId: 'CH23',
  name: '鋼痕灼骨',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'unit',
  rarity: 'rare',
  element: 'gold',
  color: 'golden',
  faction: '鋼心鍛廳',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 3,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC23_004',
  rulesText: '選擇一：鋼鐵烙印：累積 4 層鋼錠；選擇二：灼骨重擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晨露淬火（DC23-005）
// 舊格式：法術 / 稀有 / 3 費 / 框色 赤；effect DSL：damage:2,temper:2 / draw:2
// ────────────────────────────────────────

export const dc23Card005 = createOmniCardFace({
  cardId: 'DC23-005',
  chapterId: 'CH23',
  name: '晨露淬火',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'spell',
  rarity: 'rare',
  element: 'gold',
  color: 'red',
  faction: '鋼心鍛廳',
  costCpu: 3,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_005',
  rulesText: '選擇一：晨露灑落：造成 2 傷害、累積 2 層回火；選擇二：淬火歸心：抽 2 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 廳頂鍛打（DC23-006）
// 舊格式：法術 / 貴重 / 4 費 / 框色 碧；effect DSL：ingot:4 / forge:1
// ────────────────────────────────────────

export const dc23Card006 = createOmniCardFace({
  cardId: 'DC23-006',
  chapterId: 'CH23',
  name: '廳頂鍛打',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'spell',
  rarity: 'epic',
  element: 'gold',
  color: 'green',
  faction: '鋼心鍛廳',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_006',
  rulesText: '選擇一：鋼鐵匯聚：累積 4 層鋼錠；選擇二：鍛打爆發：消耗全部鋼錠，每層造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 鍛廳夜鳴（DC23-007）
// 舊格式：事件 / 普通 / 0 費 / 框色 無；effect DSL：entropy:3,imbalance:0.2 / remedy:0.2
// ────────────────────────────────────────

export const dc23Card007 = createOmniCardFace({
  cardId: 'DC23-007',
  chapterId: 'CH23',
  name: '鍛廳夜鳴',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'event',
  rarity: 'common',
  element: 'gold',
  color: 'colorless',
  faction: '鋼心鍛廳',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_007',
  rulesText: '選擇一：夜鳴低垂：燒 +3、失衡 +0.2；選擇二：寂靜禱告：解決 0.2 失衡。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 寂靜鋼霧（DC23-008）
// 舊格式：問題狀況 / 普通 / 1 費 / 框色 無；effect DSL：imbalance:0.3 / remedy:0.3
// ────────────────────────────────────────

export const dc23Card008 = createOmniCardFace({
  cardId: 'DC23-008',
  chapterId: 'CH23',
  name: '寂靜鋼霧',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'problem-situation',
  rarity: 'common',
  element: 'gold',
  color: 'colorless',
  faction: '鋼心鍛廳',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_008',
  rulesText: '選擇一：鋼霧迷眼：失衡 +0.3；選擇二：撥霧見月：失衡 -0.3。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 鋼誓之鍛（DC23-009）
// 舊格式：問題解決 / 聖典 / 4 費 / 框色 黑；effect DSL：ingot:6 / forge:1,damage:3
// ────────────────────────────────────────

export const dc23Card009 = createOmniCardFace({
  cardId: 'DC23-009',
  chapterId: 'CH23',
  name: '鋼誓之鍛',
  subtitle: '鋼心鍛廳 · Forgeheart',
  type: 'problem-resolution',
  rarity: 'mythic',
  element: 'gold',
  color: 'black',
  faction: '鋼心鍛廳',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC23_009',
  rulesText: '選擇一：立下鋼誓：累積 6 層鋼錠；選擇二：鋼誓鍛爆：消耗全部鋼錠每層 2 傷害，並造成 3 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC23'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const dc23Cards: OmniCardFace[] = [
  dc23Card001,
  dc23Card002,
  dc23Card003,
  dc23Card004,
  dc23Card005,
  dc23Card006,
  dc23Card007,
  dc23Card008,
  dc23Card009
];

console.log(
  `✅ DC23「鋼心鍛廳」trial 牌套已載入：${dc23Cards.length} 張（vibe 移植，未轉正）`
);
