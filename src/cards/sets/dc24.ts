/**
 * 🃏 DC24「晶冠穹殿 · Crystal Spire」牌套 — vibe 分支移植（trial / legacy）
 *
 * 來源：分支 `vibe/dc24-crystalspire-d8d095` 的 `game/src/dc24-cards.ts`
 * （舊格式 OmniCardDef：cardId / name / cost / color / rarity / category / choices）。
 * 移植日期：2026-12-12。規格：src/cards/omni-card-face.ts（牌面 v2）、
 * docs/CARD-AUTHORING-RULES.md；對照表與裁決見 docs/VIBE-MIGRATION.md。
 *
 * 狀態：status 'draft' + tags 'trial' / 'vibe-legacy'，未進正式卡池統計，
 * 待平衡審核與關鍵字（crystal 晶體、prism 稜鏡、refract 折射）引擎支援後再轉正。
 * 單位卡 atk/hp 為移植補值（舊格式無攻防），見 VIBE-MIGRATION.md。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';


// ────────────────────────────────────────
// 晶刃凝華（DC24-001）
// 舊格式：單位 / 普通 / 1 費 / 框色 綠；effect DSL：crystal:2 / damage:2
// ────────────────────────────────────────

export const dc24Card001 = createOmniCardFace({
  cardId: 'DC24-001',
  chapterId: 'CH24',
  name: '晶刃凝華',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'unit',
  rarity: 'common',
  element: 'earth',
  color: 'green',
  faction: '晶冠穹殿',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC24_001',
  rulesText: '選擇一：晶體凝結：累積 2 層晶體；選擇二：晶刃斬擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 稜光聖泉（DC24-002）
// 舊格式：法術 / 普通 / 2 費 / 框色 藍；effect DSL：prism:3 / heal:2
// ────────────────────────────────────────

export const dc24Card002 = createOmniCardFace({
  cardId: 'DC24-002',
  chapterId: 'CH24',
  name: '稜光聖泉',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'spell',
  rarity: 'common',
  element: 'earth',
  color: 'blue',
  faction: '晶冠穹殿',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_002',
  rulesText: '選擇一：稜光湧動：累積 3 層稜鏡；選擇二：稜光沐浴：回復 2 生命。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晶幕垂天（DC24-003）
// 舊格式：法術 / 普通 / 2 費 / 框色 紫；effect DSL：crystal:3 / draw:1
// ────────────────────────────────────────

export const dc24Card003 = createOmniCardFace({
  cardId: 'DC24-003',
  chapterId: 'CH24',
  name: '晶幕垂天',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'spell',
  rarity: 'common',
  element: 'earth',
  color: 'prismatic',
  faction: '晶冠穹殿',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_003',
  rulesText: '選擇一：晶幕垂落：累積 3 層晶體；選擇二：晶幕視野：抽 1 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晶痕裂膚（DC24-004）
// 舊格式：單位 / 稀有 / 3 費 / 框色 黃；effect DSL：crystal:4 / damage:2
// ────────────────────────────────────────

export const dc24Card004 = createOmniCardFace({
  cardId: 'DC24-004',
  chapterId: 'CH24',
  name: '晶痕裂膚',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'unit',
  rarity: 'rare',
  element: 'earth',
  color: 'golden',
  faction: '晶冠穹殿',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 3,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC24_004',
  rulesText: '選擇一：晶體烙印：累積 4 層晶體；選擇二：裂膚重擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晨露折光（DC24-005）
// 舊格式：法術 / 稀有 / 3 費 / 框色 赤；effect DSL：damage:2,prism:2 / draw:2
// ────────────────────────────────────────

export const dc24Card005 = createOmniCardFace({
  cardId: 'DC24-005',
  chapterId: 'CH24',
  name: '晨露折光',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'spell',
  rarity: 'rare',
  element: 'earth',
  color: 'red',
  faction: '晶冠穹殿',
  costCpu: 3,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_005',
  rulesText: '選擇一：晨露灑落：造成 2 傷害、累積 2 層稜鏡；選擇二：折光歸心：抽 2 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 冠頂折射（DC24-006）
// 舊格式：法術 / 貴重 / 4 費 / 框色 碧；effect DSL：crystal:4 / refract:1
// ────────────────────────────────────────

export const dc24Card006 = createOmniCardFace({
  cardId: 'DC24-006',
  chapterId: 'CH24',
  name: '冠頂折射',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'spell',
  rarity: 'epic',
  element: 'earth',
  color: 'green',
  faction: '晶冠穹殿',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_006',
  rulesText: '選擇一：晶體匯聚：累積 4 層晶體；選擇二：折射爆發：消耗全部晶體，每層造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晶殿夜鈴（DC24-007）
// 舊格式：事件 / 普通 / 0 費 / 框色 無；effect DSL：entropy:3,imbalance:0.2 / remedy:0.2
// ────────────────────────────────────────

export const dc24Card007 = createOmniCardFace({
  cardId: 'DC24-007',
  chapterId: 'CH24',
  name: '晶殿夜鈴',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'event',
  rarity: 'common',
  element: 'earth',
  color: 'colorless',
  faction: '晶冠穹殿',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_007',
  rulesText: '選擇一：夜鈴低鳴：燒 +3、失衡 +0.2；選擇二：寂靜禱告：解決 0.2 失衡。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 寂靜晶霧（DC24-008）
// 舊格式：問題狀況 / 普通 / 1 費 / 框色 無；effect DSL：imbalance:0.3 / remedy:0.3
// ────────────────────────────────────────

export const dc24Card008 = createOmniCardFace({
  cardId: 'DC24-008',
  chapterId: 'CH24',
  name: '寂靜晶霧',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'problem-situation',
  rarity: 'common',
  element: 'earth',
  color: 'colorless',
  faction: '晶冠穹殿',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_008',
  rulesText: '選擇一：晶霧迷眼：失衡 +0.3；選擇二：撥霧見月：失衡 -0.3。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晶誓之裂（DC24-009）
// 舊格式：問題解決 / 聖典 / 4 費 / 框色 黑；effect DSL：crystal:6 / refract:1,damage:3
// ────────────────────────────────────────

export const dc24Card009 = createOmniCardFace({
  cardId: 'DC24-009',
  chapterId: 'CH24',
  name: '晶誓之裂',
  subtitle: '晶冠穹殿 · Crystal Spire',
  type: 'problem-resolution',
  rarity: 'mythic',
  element: 'earth',
  color: 'black',
  faction: '晶冠穹殿',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC24_009',
  rulesText: '選擇一：立下晶誓：累積 6 層晶體；選擇二：晶誓折爆：消耗全部晶體每層 2 傷害，並造成 3 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC24'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const dc24Cards: OmniCardFace[] = [
  dc24Card001,
  dc24Card002,
  dc24Card003,
  dc24Card004,
  dc24Card005,
  dc24Card006,
  dc24Card007,
  dc24Card008,
  dc24Card009
];

console.log(
  `✅ DC24「晶冠穹殿」trial 牌套已載入：${dc24Cards.length} 張（vibe 移植，未轉正）`
);
