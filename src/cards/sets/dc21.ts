/**
 * 🃏 DC21「晶脈秘廷 · Runecourt」牌套 — vibe 分支移植（trial / legacy）
 *
 * 來源：分支 `vibe/dc21-runecourt-d8d095` 的 `game/src/dc21-cards.ts`
 * （舊格式 OmniCardDef：cardId / name / cost / color / rarity / category / choices）。
 * 移植日期：2026-12-12。規格：src/cards/omni-card-face.ts（牌面 v2）、
 * docs/CARD-AUTHORING-RULES.md；對照表與裁決見 docs/VIBE-MIGRATION.md。
 *
 * 狀態：status 'draft' + tags 'trial' / 'vibe-legacy'，未進正式卡池統計，
 * 待平衡審核與關鍵字（rune 符文、channel 引導、catalyst 催化）引擎支援後再轉正。
 * 單位卡 atk/hp 為移植補值（舊格式無攻防），見 VIBE-MIGRATION.md。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';


// ────────────────────────────────────────
// 符刃刻光（DC21-001）
// 舊格式：單位 / 普通 / 1 費 / 框色 綠；effect DSL：rune:2 / damage:2
// ────────────────────────────────────────

export const dc21Card001 = createOmniCardFace({
  cardId: 'DC21-001',
  chapterId: 'CH21',
  name: '符刃刻光',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'unit',
  rarity: 'common',
  element: 'spirit',
  color: 'green',
  faction: '晶脈秘廷',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC21_001',
  rulesText: '選擇一：符文刻印：累積 2 層符文；選擇二：符刃斬擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 引導靈泉（DC21-002）
// 舊格式：法術 / 普通 / 2 費 / 框色 藍；effect DSL：channel:3 / heal:2
// ────────────────────────────────────────

export const dc21Card002 = createOmniCardFace({
  cardId: 'DC21-002',
  chapterId: 'CH21',
  name: '引導靈泉',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'spell',
  rarity: 'common',
  element: 'spirit',
  color: 'blue',
  faction: '晶脈秘廷',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_002',
  rulesText: '選擇一：靈泉引導：累積 3 層引導；選擇二：靈泉沐浴：回復 2 生命。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 秘幕垂天（DC21-003）
// 舊格式：法術 / 普通 / 2 費 / 框色 紫；effect DSL：rune:3 / draw:1
// ────────────────────────────────────────

export const dc21Card003 = createOmniCardFace({
  cardId: 'DC21-003',
  chapterId: 'CH21',
  name: '秘幕垂天',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'spell',
  rarity: 'common',
  element: 'spirit',
  color: 'prismatic',
  faction: '晶脈秘廷',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_003',
  rulesText: '選擇一：秘幕垂落：累積 3 層符文；選擇二：秘幕視野：抽 1 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 符痕灼脈（DC21-004）
// 舊格式：單位 / 稀有 / 3 費 / 框色 黃；effect DSL：rune:4 / damage:2
// ────────────────────────────────────────

export const dc21Card004 = createOmniCardFace({
  cardId: 'DC21-004',
  chapterId: 'CH21',
  name: '符痕灼脈',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'unit',
  rarity: 'rare',
  element: 'spirit',
  color: 'golden',
  faction: '晶脈秘廷',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 3,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC21_004',
  rulesText: '選擇一：秘法烙印：累積 4 層符文；選擇二：灼脈重擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晨露導流（DC21-005）
// 舊格式：法術 / 稀有 / 3 費 / 框色 赤；effect DSL：damage:2,channel:2 / draw:2
// ────────────────────────────────────────

export const dc21Card005 = createOmniCardFace({
  cardId: 'DC21-005',
  chapterId: 'CH21',
  name: '晨露導流',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'spell',
  rarity: 'rare',
  element: 'spirit',
  color: 'red',
  faction: '晶脈秘廷',
  costCpu: 3,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_005',
  rulesText: '選擇一：晨露灑落：造成 2 傷害、累積 2 層引導；選擇二：導流歸脈：抽 2 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 廷頂催化（DC21-006）
// 舊格式：法術 / 貴重 / 4 費 / 框色 碧；effect DSL：rune:4 / catalyst:1
// ────────────────────────────────────────

export const dc21Card006 = createOmniCardFace({
  cardId: 'DC21-006',
  chapterId: 'CH21',
  name: '廷頂催化',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'spell',
  rarity: 'epic',
  element: 'spirit',
  color: 'green',
  faction: '晶脈秘廷',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_006',
  rulesText: '選擇一：秘力匯聚：累積 4 層符文；選擇二：催化爆發：消耗全部符文，每層造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 靜廷夜鈴（DC21-007）
// 舊格式：事件 / 普通 / 0 費 / 框色 無；effect DSL：entropy:3,imbalance:0.2 / remedy:0.2
// ────────────────────────────────────────

export const dc21Card007 = createOmniCardFace({
  cardId: 'DC21-007',
  chapterId: 'CH21',
  name: '靜廷夜鈴',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'event',
  rarity: 'common',
  element: 'spirit',
  color: 'colorless',
  faction: '晶脈秘廷',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_007',
  rulesText: '選擇一：夜鈴低鳴：燒 +3、失衡 +0.2；選擇二：寂靜禱告：解決 0.2 失衡。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 寂靜秘霧（DC21-008）
// 舊格式：問題狀況 / 普通 / 1 費 / 框色 無；effect DSL：imbalance:0.3 / remedy:0.3
// ────────────────────────────────────────

export const dc21Card008 = createOmniCardFace({
  cardId: 'DC21-008',
  chapterId: 'CH21',
  name: '寂靜秘霧',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'problem-situation',
  rarity: 'common',
  element: 'spirit',
  color: 'colorless',
  faction: '晶脈秘廷',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_008',
  rulesText: '選擇一：秘霧迷眼：失衡 +0.3；選擇二：撥霧見月：失衡 -0.3。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 符誓之爆（DC21-009）
// 舊格式：問題解決 / 聖典 / 4 費 / 框色 黑；effect DSL：rune:6 / catalyst:1,damage:3
// ────────────────────────────────────────

export const dc21Card009 = createOmniCardFace({
  cardId: 'DC21-009',
  chapterId: 'CH21',
  name: '符誓之爆',
  subtitle: '晶脈秘廷 · Runecourt',
  type: 'problem-resolution',
  rarity: 'mythic',
  element: 'spirit',
  color: 'black',
  faction: '晶脈秘廷',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC21_009',
  rulesText: '選擇一：立下符誓：累積 6 層符文；選擇二：符誓催爆：消耗全部符文每層 2 傷害，並造成 3 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC21'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const dc21Cards: OmniCardFace[] = [
  dc21Card001,
  dc21Card002,
  dc21Card003,
  dc21Card004,
  dc21Card005,
  dc21Card006,
  dc21Card007,
  dc21Card008,
  dc21Card009
];

console.log(
  `✅ DC21「晶脈秘廷」trial 牌套已載入：${dc21Cards.length} 張（vibe 移植，未轉正）`
);
