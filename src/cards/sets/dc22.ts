/**
 * 🃏 DC22「焰心熔爐 · Ember Crucible」牌套 — vibe 分支移植（trial / legacy）
 *
 * 來源：分支 `vibe/dc22-embercrucible-d8d095` 的 `game/src/dc22-cards.ts`
 * （舊格式 OmniCardDef：cardId / name / cost / color / rarity / category / choices）。
 * 移植日期：2026-12-12。規格：src/cards/omni-card-face.ts（牌面 v2）、
 * docs/CARD-AUTHORING-RULES.md；對照表與裁決見 docs/VIBE-MIGRATION.md。
 *
 * 狀態：status 'draft' + tags 'trial' / 'vibe-legacy'，未進正式卡池統計，
 * 待平衡審核與關鍵字（ember 餘燼、warmth 暖意、inferno 烈焰）引擎支援後再轉正。
 * 單位卡 atk/hp 為移植補值（舊格式無攻防），見 VIBE-MIGRATION.md。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';


// ────────────────────────────────────────
// 焰牙餘燼（DC22-001）
// 舊格式：單位 / 普通 / 1 費 / 框色 綠；effect DSL：ember:2 / damage:2
// ────────────────────────────────────────

export const dc22Card001 = createOmniCardFace({
  cardId: 'DC22-001',
  chapterId: 'CH22',
  name: '焰牙餘燼',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'unit',
  rarity: 'common',
  element: 'fire',
  color: 'green',
  faction: '焰心熔爐',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC22_001',
  rulesText: '選擇一：餘燼凝結：累積 2 層餘燼；選擇二：焰牙撕咬：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 暖泉湧動（DC22-002）
// 舊格式：法術 / 普通 / 2 費 / 框色 藍；effect DSL：warmth:3 / heal:2
// ────────────────────────────────────────

export const dc22Card002 = createOmniCardFace({
  cardId: 'DC22-002',
  chapterId: 'CH22',
  name: '暖泉湧動',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'spell',
  rarity: 'common',
  element: 'fire',
  color: 'blue',
  faction: '焰心熔爐',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_002',
  rulesText: '選擇一：暖泉湧動：累積 3 層暖意；選擇二：暖泉沐浴：回復 2 生命。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 火幕燎天（DC22-003）
// 舊格式：法術 / 普通 / 2 費 / 框色 紫；effect DSL：ember:3 / draw:1
// ────────────────────────────────────────

export const dc22Card003 = createOmniCardFace({
  cardId: 'DC22-003',
  chapterId: 'CH22',
  name: '火幕燎天',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'spell',
  rarity: 'common',
  element: 'fire',
  color: 'prismatic',
  faction: '焰心熔爐',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_003',
  rulesText: '選擇一：火幕燎原：累積 3 層餘燼；選擇二：火幕視野：抽 1 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 焰痕灼膚（DC22-004）
// 舊格式：單位 / 稀有 / 3 費 / 框色 黃；effect DSL：ember:4 / damage:2
// ────────────────────────────────────────

export const dc22Card004 = createOmniCardFace({
  cardId: 'DC22-004',
  chapterId: 'CH22',
  name: '焰痕灼膚',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'unit',
  rarity: 'rare',
  element: 'fire',
  color: 'golden',
  faction: '焰心熔爐',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 3,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_DC22_004',
  rulesText: '選擇一：烈焰烙印：累積 4 層餘燼；選擇二：灼膚重擊：造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 晨露暖爐（DC22-005）
// 舊格式：法術 / 稀有 / 3 費 / 框色 赤；effect DSL：damage:2,warmth:2 / draw:2
// ────────────────────────────────────────

export const dc22Card005 = createOmniCardFace({
  cardId: 'DC22-005',
  chapterId: 'CH22',
  name: '晨露暖爐',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'spell',
  rarity: 'rare',
  element: 'fire',
  color: 'red',
  faction: '焰心熔爐',
  costCpu: 3,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_005',
  rulesText: '選擇一：晨露灑落：造成 2 傷害、累積 2 層暖意；選擇二：暖爐歸心：抽 2 張牌。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 爐頂烈焰（DC22-006）
// 舊格式：法術 / 貴重 / 4 費 / 框色 碧；effect DSL：ember:4 / inferno:1
// ────────────────────────────────────────

export const dc22Card006 = createOmniCardFace({
  cardId: 'DC22-006',
  chapterId: 'CH22',
  name: '爐頂烈焰',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'spell',
  rarity: 'epic',
  element: 'fire',
  color: 'green',
  faction: '焰心熔爐',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_006',
  rulesText: '選擇一：火焰匯聚：累積 4 層餘燼；選擇二：烈焰爆發：消耗全部餘燼，每層造成 2 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 爐夜靜鳴（DC22-007）
// 舊格式：事件 / 普通 / 0 費 / 框色 無；effect DSL：entropy:3,imbalance:0.2 / remedy:0.2
// ────────────────────────────────────────

export const dc22Card007 = createOmniCardFace({
  cardId: 'DC22-007',
  chapterId: 'CH22',
  name: '爐夜靜鳴',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'event',
  rarity: 'common',
  element: 'fire',
  color: 'colorless',
  faction: '焰心熔爐',
  costCpu: 0,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_007',
  rulesText: '選擇一：爐夜低鳴：燒 +3、失衡 +0.2；選擇二：寂靜禱告：解決 0.2 失衡。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 寂靜爐火（DC22-008）
// 舊格式：問題狀況 / 普通 / 1 費 / 框色 無；effect DSL：imbalance:0.3 / remedy:0.3
// ────────────────────────────────────────

export const dc22Card008 = createOmniCardFace({
  cardId: 'DC22-008',
  chapterId: 'CH22',
  name: '寂靜爐火',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'problem-situation',
  rarity: 'common',
  element: 'fire',
  color: 'colorless',
  faction: '焰心熔爐',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_008',
  rulesText: '選擇一：爐火迷眼：失衡 +0.3；選擇二：撥火見月：失衡 -0.3。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 焰誓之爆（DC22-009）
// 舊格式：問題解決 / 聖典 / 4 費 / 框色 黑；effect DSL：ember:6 / inferno:1,damage:3
// ────────────────────────────────────────

export const dc22Card009 = createOmniCardFace({
  cardId: 'DC22-009',
  chapterId: 'CH22',
  name: '焰誓之爆',
  subtitle: '焰心熔爐 · Ember Crucible',
  type: 'problem-resolution',
  rarity: 'mythic',
  element: 'fire',
  color: 'black',
  faction: '焰心熔爐',
  costCpu: 4,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_DC22_009',
  rulesText: '選擇一：立下焰誓：累積 6 層餘燼；選擇二：焰誓爆裂：消耗全部餘燼每層 2 傷害，並造成 3 傷害。',
  tags: ['trial', 'vibe-legacy', 'DC22'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// 牌套匯總
// ────────────────────────────────────────

export const dc22Cards: OmniCardFace[] = [
  dc22Card001,
  dc22Card002,
  dc22Card003,
  dc22Card004,
  dc22Card005,
  dc22Card006,
  dc22Card007,
  dc22Card008,
  dc22Card009
];

console.log(
  `✅ DC22「焰心熔爐」trial 牌套已載入：${dc22Cards.length} 張（vibe 移植，未轉正）`
);
