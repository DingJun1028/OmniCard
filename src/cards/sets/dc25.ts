/**
 * 🃏 DC25「棘冠荒林 · Thornweald」牌套 — vibe 分支移植（trial / legacy）
 *
 * 來源：分支 `vibe/dc25-thornweald-d8d095` 的 `game/src/dc25-cards.ts`
 * （舊格式 OmniCardDef：cardId / name / cost / color / rarity / category / choices）。
 * 移植日期：2026-12-12。規格：src/cards/omni-card-face.ts（牌面 v2）、
 * docs/CARD-AUTHORING-RULES.md；對照表與裁決見 docs/VIBE-MIGRATION.md。
 *
 * 狀態：status 'draft' + tags 'trial' / 'vibe-legacy'，未進正式卡池統計，
 * 待平衡審核與關鍵字（briar 荊棘、sap 樹汁、overgrow 蔓生）引擎支援後再轉正。
 * 單位卡 atk/hp 為移植補值（舊格式無攻防），見 VIBE-MIGRATION.md。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';


// ────────────────────────────────────────
// 棘刃凝刺（DC25-001）
// 舊格式：單位 / 普通 / 1 費 / 框色 綠；effect DSL：briar:2 / damage:2
// ────────────────────────────────────────

export const dc25Card001 = createOmniCardFace({
  cardId: 'DC25-001',
  chapterId: 'CH25',
  name: '棘刃凝刺',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'unit',
  rarity: 'common',
  element: 'wood',
  color: 'green',
  faction: '棘冠荒林',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC25_001',
  rulesText: '選擇一：荊棘凝結：累積 2 層荊棘；選擇二：棘刃刺擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 樹汁甘泉（DC25-002）
// 舊格式：法術 / 普通 / 2 費 / 框色 藍；effect DSL：sap:3 / heal:2
// ────────────────────────────────────────

export const dc25Card002 = createOmniCardFace({
  cardId: 'DC25-002',
  chapterId: 'CH25',
  name: '樹汁甘泉',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'spell',
  rarity: 'common',
  element: 'wood',
  color: 'blue',
  faction: '棘冠荒林',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_002',
  rulesText: '選擇一：甘泉湧動：累積 3 層樹汁；選擇二：樹汁沐浴：回復 2 生命。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 綠幕垂天（DC25-003）
// 舊格式：法術 / 普通 / 2 費 / 框色 紫；effect DSL：briar:3 / draw:1
// ────────────────────────────────────────

export const dc25Card003 = createOmniCardFace({
  cardId: 'DC25-003',
  chapterId: 'CH25',
  name: '綠幕垂天',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'spell',
  rarity: 'common',
  element: 'wood',
  color: 'prismatic',
  faction: '棘冠荒林',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_003',
  rulesText: '選擇一：綠幕垂落：累積 3 層荊棘；選擇二：綠幕視野：抽 1 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 棘痕裂膚（DC25-004）
// 舊格式：單位 / 稀有 / 3 費 / 框色 黃；effect DSL：briar:4 / damage:2
// ────────────────────────────────────────

export const dc25Card004 = createOmniCardFace({
  cardId: 'DC25-004',
  chapterId: 'CH25',
  name: '棘痕裂膚',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'unit',
  rarity: 'rare',
  element: 'wood',
  color: 'golden',
  faction: '棘冠荒林',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 3,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC25_004',
  rulesText: '選擇一：荊棘烙印：累積 4 層荊棘；選擇二：裂膚重擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晨露潤林（DC25-005）
// 舊格式：法術 / 稀有 / 3 費 / 框色 赤；effect DSL：damage:2,sap:2 / draw:2
// ────────────────────────────────────────

export const dc25Card005 = createOmniCardFace({
  cardId: 'DC25-005',
  chapterId: 'CH25',
  name: '晨露潤林',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'spell',
  rarity: 'rare',
  element: 'wood',
  color: 'red',
  faction: '棘冠荒林',
  costCpu: 3,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_005',
  rulesText: '選擇一：晨露灑落：造成 2 傷害、累積 2 層樹汁；選擇二：潤林歸心：抽 2 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 冠頂蔓生（DC25-006）
// 舊格式：法術 / 貴重 / 4 費 / 框色 碧；effect DSL：briar:4 / overgrow:1
// ────────────────────────────────────────

export const dc25Card006 = createOmniCardFace({
  cardId: 'DC25-006',
  chapterId: 'CH25',
  name: '冠頂蔓生',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'spell',
  rarity: 'epic',
  element: 'wood',
  color: 'green',
  faction: '棘冠荒林',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_006',
  rulesText: '選擇一：荊棘匯聚：累積 4 層荊棘；選擇二：蔓生爆發：消耗全部荊棘，每層造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 荒林夜鳴（DC25-007）
// 舊格式：事件 / 普通 / 0 費 / 框色 無；effect DSL：entropy:3,imbalance:0.2 / remedy:0.2
// ────────────────────────────────────────

export const dc25Card007 = createOmniCardFace({
  cardId: 'DC25-007',
  chapterId: 'CH25',
  name: '荒林夜鳴',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'event',
  rarity: 'common',
  element: 'wood',
  color: 'colorless',
  faction: '棘冠荒林',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_007',
  rulesText: '選擇一：夜鳴低垂：燒 +3、失衡 +0.2；選擇二：寂靜禱告：解決 0.2 失衡。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 寂靜棘霧（DC25-008）
// 舊格式：問題狀況 / 普通 / 1 費 / 框色 無；effect DSL：imbalance:0.3 / remedy:0.3
// ────────────────────────────────────────

export const dc25Card008 = createOmniCardFace({
  cardId: 'DC25-008',
  chapterId: 'CH25',
  name: '寂靜棘霧',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'problem-situation',
  rarity: 'common',
  element: 'wood',
  color: 'colorless',
  faction: '棘冠荒林',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_008',
  rulesText: '選擇一：棘霧迷眼：失衡 +0.3；選擇二：撥霧見月：失衡 -0.3。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 棘誓之纏（DC25-009）
// 舊格式：問題解決 / 聖典 / 4 費 / 框色 黑；effect DSL：briar:6 / overgrow:1,damage:3
// ────────────────────────────────────────

export const dc25Card009 = createOmniCardFace({
  cardId: 'DC25-009',
  chapterId: 'CH25',
  name: '棘誓之纏',
  subtitle: '棘冠荒林 · Thornweald',
  type: 'problem-resolution',
  rarity: 'mythic',
  element: 'wood',
  color: 'black',
  faction: '棘冠荒林',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC25_009',
  rulesText: '選擇一：立下棘誓：累積 6 層荊棘；選擇二：棘誓蔓爆：消耗全部荊棘每層 2 傷害，並造成 3 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC25'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const dc25Cards: OmniCardFace[] = [
  dc25Card001,
  dc25Card002,
  dc25Card003,
  dc25Card004,
  dc25Card005,
  dc25Card006,
  dc25Card007,
  dc25Card008,
  dc25Card009
];

console.log(
  `✅ DC25「棘冠荒林」trial 牌套已載入：${dc25Cards.length} 張（vibe 移植，未轉正）`
);
