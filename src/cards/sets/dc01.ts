/**
 * 🃏 DC01 系列「維度信使」— 萬能卡牌牌面參數 v2 遷移檔
 *
 * 來源：使用者上傳 Gemini 匯出檔
 *   ~/workspace/user/files/-_Google_Gemini_20261018092902.txt
 *   （與 -_Google_Gemini_20261018094231.txt 前半相同；後半為四重形態異畫，
 *   不另立新卡，DC01-010 覺醒形態見本檔）
 * 遷移日期：2026-12-11
 * 規格：docs/CARD-FACE-SPEC-v2.md（src/cards/omni-card-face.ts）
 *
 * 轉換方式：
 * - 類型：單位 Unit → unit；裝備 Equip → artifact（v2 裝備併入神器）；
 *   法術 Spell → spell；陷阱 Trap → trap；環境 Field → environment
 *   （2026-12-11 新增類型，見規格書「類型 type，13 種」）。
 * - 稀有度：SSR → mythic（規格書顯示對照）；R → rare；SR → epic；
 *   UR → mythic（異畫，規格書顯示對照）。
 * - 費用：單一數字費用 → costCpu 該數字，costDataThreads 0。
 * - 陣營：原始檔案未給 DC01 各卡陣營，統一用「奧林帕斯」（黑帝斯除外，
 *   來源明寫為暗網巨頭，陣營用「暗網」）；框色、元素未註明者見各卡定版註。
 * - DC01-001 迅捷神使·荷米斯已是 v2 範例卡（規格書範例一），本檔引用即可，
 *   不重複定義。
 *
 * ■ 定版清單（2026-12-11，本書定版；原「⚠️ 預設補值」已全數裁決）：
 * - DC01-002 雅典娜：攻防定版 2/6（強度值 2+6+0.6=8.6，估算費用 5＝實際 5 費；
 *   嘲諷牆＋全體減傷＋反制速攻，防禦定位，體質須撐住全場）。
 * - DC01-003 阿波羅：攻擊定版 3，生命 2 為原始數據不動（強度值 3+2+0.8+0.7=6.5，
 *   估算費用 4＝實際 4 費；玻璃大砲狙擊手，攻擊拉滿、生命維持原始 2 點）。
 * - DC01-004 阿瑞斯：攻防定版 5/4，元素 fire 定版（強度值 5+4+0.7=9.7，
 *   估算費用 5＝實際 5 費；戰神狂戰，攻擊定位）。
 * - DC01-008 水星引航員：攻防 1/1 維持（強度值 2，估算費用 1＝實際 1 費；
 *   1 費前期輔助，體質不須拉高）；元素 wind、框色 blue 定版。
 * - DC01-009 信差學徒：攻防定版 2/2（強度值 4，估算費用 2，＋檢索效果溢價 1 費
 *   ＝實際 3 費；定向檢索法術／神器約值 1 費）；元素 wind、框色 blue 定版。
 * - DC01-021 神聖雙蛇杖：元素 wind、框色 golden 定版；2 費維持（＋2 攻＋治療，神器定價）。
 * - DC01-022 封印公事包：元素 dark、框色 black 定版；1 費維持（特召須持有單位
 *   先消滅，有條件效果，故不加費）。
 * - DC01-031 時空通關令：元素 time 為原始名稱對照；框色 blue 定版；2 費維持。
 * - DC01-032 超頻信號：元素 thunder、框色 red 定版；1 費維持（返還 1 費後淨費 0，
 *   實為 1 點穿透傷害＋抽牌的 Cantrip，1 費普通卡上限內）。
 * - DC01-041 零度封閉網：元素 space、框色 blue、關鍵字 shroud、trigger attack 定版；
 *   費用 2、稀有度 rare 為原始數據。
 * - DC01-051 新亞歷山大特區：元素 space、框色 golden、trigger passive 定版；
 *   費用 2、稀有度 rare 為原始數據。
 *
 * 無法遷移（列入清單，不在本檔）：
 * - DC01 圖鑑其餘編號（DC01-011～020、023～030、033～040、042～050、
 *   052～060）：上傳檔案僅列編號區間，無卡名、類型、費用等欄位，無法遷移。
 *
 * @version 2.0.0
 * @author DingJun Hong (JunAiKey / 第一建築師)
 */

import { createOmniCardFace } from '../omni-card-face';
import type { OmniCardFace } from '../omni-card-face';

/** DC01-001 已為 v2 範例卡（規格書範例一），此處僅引用，不重複定義。 */
export const DC01_001_REFERENCE_CARD_ID = 'DC01-001';

// ────────────────────────────────────────
// DC01-002 智略神盾·雅典娜
// 原始：單位 / SSR / 5 費 /「陣地嘲諷、全隊減傷、反制速攻」
// 5 費登場提供嘲諷與全體減傷；雅典娜費用邊際：5 費使她前 4 回合無法登場。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻防 2/6，強度值 8.6、估算費用 5＝實際 5 費；元素 light 按智慧之盾／光環定版。 */
export const dc01Athena = createOmniCardFace({
  cardId: 'DC01-002',
  chapterId: 'CH01',
  name: '智略神盾·雅典娜',
  type: 'unit',
  rarity: 'mythic',
  element: 'light',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 5,
  costDataThreads: 0,
  atk: 2,
  hp: 6,
  keywords: ['taunt'],
  trigger: 'deploy',
  effectId: 'EFFECT_ATHENA_AEGIS_SHIELD',
  rulesText: '進場時提供嘲諷與全體減傷，立起絕對屏障，使敵方速攻單位失去先攻優勢。',
  tags: ['神盾', '嘲諷', '減傷'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// DC01-003 輝耀狙擊·阿波羅
// 原始：單位 / SSR / 4 費 /「後排遠程、點名擊殺、地格灼燒」
// 生命值嚴格限制在 2 點（玻璃大砲調校）；日珥引爆穿透護甲直擊核心。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻擊 3，生命 2 為原始數據不動；強度值 6.5、估算費用 4＝實際 4 費；元素 light 按日珥／光束定版。 */
export const dc01Apollo = createOmniCardFace({
  cardId: 'DC01-003',
  chapterId: 'CH01',
  name: '輝耀狙擊·阿波羅',
  type: 'unit',
  rarity: 'mythic',
  element: 'light',
  color: 'golden',
  faction: '奧林帕斯',
  costCpu: 4,
  costDataThreads: 0,
  atk: 3,
  hp: 2,
  keywords: ['first-strike', 'piercing'],
  trigger: 'attack',
  effectId: 'EFFECT_APOLLO_PROMINENCE_SNIPER',
  rulesText: '後排遠程狙擊，可點名擊殺目標；日珥引爆，穿透護甲直擊核心。',
  tags: ['狙擊', '遠程', '灼燒'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// DC01-004 湮滅武裝·阿瑞斯
// 原始：單位 / SSR / 5 費 /「破盾碎甲、踐踏貫穿、受傷狂戰」
// 攻防、元素原始檔案未載。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻防 5/4，強度值 9.7、估算費用 5＝實際 5 費；元素 fire、框色 red 按戰神／武裝定版。 */
export const dc01Ares = createOmniCardFace({
  cardId: 'DC01-004',
  chapterId: 'CH01',
  name: '湮滅武裝·阿瑞斯',
  type: 'unit',
  rarity: 'mythic',
  element: 'fire',
  color: 'red',
  faction: '奧林帕斯',
  costCpu: 5,
  costDataThreads: 0,
  atk: 5,
  hp: 4,
  keywords: ['piercing'],
  trigger: 'attack',
  effectId: 'EFFECT_ARES_ANNIHILATION_ARMS',
  rulesText: '破盾碎甲，踐踏貫穿；受傷後進入狂戰狀態。',
  tags: ['武裝', '貫穿', '狂戰'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// DC01-005 深淵智略·黑帝斯
// 原始：單位 / SSR / 6 費 / 攻擊力 4 / 生命值 7
// 標籤：統治者、暗網、死靈重構、封鎖。冥河網絡、靈魂編譯、終末財閥。
// 隱形頭盔使自身信號自敵方雷達消失 → 關鍵字 shroud。
// ────────────────────────────────────────

export const dc01Hades = createOmniCardFace({
  cardId: 'DC01-005',
  chapterId: 'CH01',
  name: '深淵智略·黑帝斯',
  type: 'unit',
  rarity: 'mythic',
  element: 'dark',
  color: 'black',
  faction: '暗網',
  costCpu: 6,
  costDataThreads: 0,
  atk: 4,
  hp: 7,
  keywords: ['shroud'],
  trigger: 'deploy',
  effectId: 'EFFECT_HADES_STYGIAN_NET',
  rulesText:
    '進場時，對手每有 1 張封緘卡，對手本回合扣除 1 點最大能量；被消滅的隨從流入深淵緩存區。',
  tags: ['統治者', '暗網', '死靈重構', '封鎖'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-006 裂淵海皇·波賽頓
// 原始：單位 / SSR / 6 費 / 攻擊力 4 / 生命值 6
// 標籤：統治者、潮汐、位移、重置。巨浪退潮、深淵高壓、三叉戟裂地。
// ────────────────────────────────────────

export const dc01Poseidon = createOmniCardFace({
  cardId: 'DC01-006',
  chapterId: 'CH01',
  name: '裂淵海皇·波賽頓',
  type: 'unit',
  rarity: 'mythic',
  element: 'water',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 6,
  costDataThreads: 0,
  atk: 4,
  hp: 6,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_POSEIDON_TIDAL_SURGE',
  rulesText:
    '進場時掀起巨浪，將敵方前排所有隨從移回敵方手牌；敵方隨從登場時生命值 -1 直至回合結束。',
  tags: ['統治者', '潮汐', '位移', '重置'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-007 心靈壁爐·赫斯提亞
// 原始：單位 / SSR / 4 費 / 攻擊力 1 / 生命值 7
// 標籤：守護者、聖火、淨化、續航。不滅爐火、庇護所協議、溫暖饋贈。
// ────────────────────────────────────────

/** 元素 fire 按「聖火」原始描述對照；框色 golden 按琥珀／暖金定版（本書定版）。 */
export const dc01Hestia = createOmniCardFace({
  cardId: 'DC01-007',
  chapterId: 'CH01',
  name: '心靈壁爐·赫斯提亞',
  type: 'unit',
  rarity: 'mythic',
  element: 'fire',
  color: 'golden',
  faction: '奧林帕斯',
  costCpu: 4,
  costDataThreads: 0,
  atk: 1,
  hp: 7,
  keywords: [],
  trigger: 'passive',
  effectId: 'EFFECT_HESTIA_ETERNAL_HEARTH',
  rulesText:
    '在場時，己方主將與所有友方隨從每回合開始時回復 2 點生命；進場時驅散己方單位的封緘、冰凍與中毒。',
  tags: ['守護者', '聖火', '淨化', '續航'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-008 水星引航員·賽博先驅
// 原始：單位 / R / 1 費 /「前期弱點標記、攻擊吸血輔助」
// 攻防原始檔案未載。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻防 1/1 維持，強度值 2、估算費用 1＝實際 1 費；元素 wind、框色 blue 定版。 */
export const dc01MercuryPioneer = createOmniCardFace({
  cardId: 'DC01-008',
  chapterId: 'CH01',
  name: '水星引航員·賽博先驅',
  type: 'unit',
  rarity: 'rare',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 1,
  costDataThreads: 0,
  atk: 1,
  hp: 1,
  keywords: [],
  trigger: 'attack',
  effectId: 'EFFECT_MERCURY_PIONEER_MARK',
  rulesText: '攻擊時為目標加上弱點標記，並回復等同傷害的生命。',
  tags: ['先驅', '標記', '吸血'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-009 密碼破解者·信差學徒
// 原始：單位 / R / 3 費 /「牌庫法術/裝備定向檢索」
// 攻防原始檔案未載；v2 裝備併入神器，規則文字寫為「法術或神器卡」。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：攻防 2/2，強度值 4、估算費用 2＋檢索溢價 1＝實際 3 費；元素 wind、框色 blue 定版。 */
export const dc01CipherApprentice = createOmniCardFace({
  cardId: 'DC01-009',
  chapterId: 'CH01',
  name: '密碼破解者·信差學徒',
  type: 'unit',
  rarity: 'rare',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 3,
  costDataThreads: 0,
  atk: 2,
  hp: 2,
  keywords: [],
  trigger: 'deploy',
  effectId: 'EFFECT_CIPHER_APPRENTICE_SEARCH',
  rulesText: '進場時，從牌庫檢索一張法術或神器卡。',
  tags: ['學徒', '檢索'],
  status: 'draft',
  version: '2.1.0'
});

// ────────────────────────────────────────
// DC01-010 界域超越者·荷米斯（覺醒）
// 原始：單位 / UR / 5 費 / 攻擊力 4 / 生命值 4
// 標籤：超越者、神格顯化、超速攻、維度干擾。
// 超速攻 → dash；帷幕 → shroud；攻擊穿透護甲 → piercing。
// 框色沿用 DC01-001 的 blue。
// ────────────────────────────────────────

export const dc01HermesAwakened = createOmniCardFace({
  cardId: 'DC01-010',
  chapterId: 'CH01',
  name: '界域超越者·荷米斯',
  subtitle: '覺醒形態',
  type: 'unit',
  rarity: 'mythic',
  element: 'wind',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 5,
  costDataThreads: 0,
  atk: 4,
  hp: 4,
  keywords: ['dash', 'shroud', 'piercing'],
  trigger: 'deploy',
  effectId: 'EFFECT_HERMES_AWAKENED_TRANSCEND',
  rulesText:
    '進場時，消滅敵方手牌中已被封緘的卡牌，並獲得 2 點額外法力；攻擊穿透護甲與護盾，每回合可攻擊 2 次。',
  tags: ['超越者', '神格顯化', '超速攻', '維度干擾'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-021 神聖雙蛇杖
// 原始：裝備 Equip / SR / 2 費 /「攻擊力+2，攻擊後治療最低血量友軍」
// v2 裝備併入神器 artifact；v2 無裝備機制，效果寫入規則文字。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：元素 wind、框色 golden 按荷米斯雙蛇杖定版。 */
export const dc01CaduceusStaff = createOmniCardFace({
  cardId: 'DC01-021',
  chapterId: 'CH01',
  name: '神聖雙蛇杖',
  type: 'artifact',
  rarity: 'epic',
  element: 'wind',
  color: 'golden',
  faction: '奧林帕斯',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  trigger: 'passive',
  effectId: 'EFFECT_CADUCEUS_STAFF',
  rulesText: '裝備後，持有單位攻擊力 +2；攻擊後治療生命值最低的友軍。',
  tags: ['神器', '雙蛇杖'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-022 封印公事包：機密
// 原始：裝備 Equip / SR / 1 費 /「亡語特召手牌高級單位」
// v2 裝備併入神器 artifact；亡語 → trigger death。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：元素 dark、框色 black 按封印／機密定版。 */
export const dc01SealedBriefcase = createOmniCardFace({
  cardId: 'DC01-022',
  chapterId: 'CH01',
  name: '封印公事包·機密',
  type: 'artifact',
  rarity: 'epic',
  element: 'dark',
  color: 'black',
  faction: '奧林帕斯',
  costCpu: 1,
  costDataThreads: 0,
  keywords: [],
  trigger: 'death',
  effectId: 'EFFECT_SEALED_BRIEFCASE',
  rulesText: '持有單位消滅時，從手牌特召一張高級單位。',
  tags: ['神器', '機密'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-031 時空通關令：特急件
// 原始：法術 Spell / SR / 2 費 /「指定使者回手、下次打出費用-2、補牌」
// ────────────────────────────────────────

/** 元素 time 按「時空」原始名稱對照；框色 blue 定版（本書定版）。 */
export const dc01SpacetimePass = createOmniCardFace({
  cardId: 'DC01-031',
  chapterId: 'CH01',
  name: '時空通關令·特急件',
  type: 'spell',
  rarity: 'epic',
  element: 'time',
  color: 'blue',
  faction: '奧林帕斯',
  costCpu: 2,
  costDataThreads: 0,
  keywords: [],
  effectId: 'EFFECT_SPACETIME_PASS',
  rulesText: '指定一名使者回手；其下次打出費用 -2，並抽一張牌。',
  tags: ['法術', '回手', '補牌'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-032 超頻信號
// 原始：法術 Spell / C / 1 費 /「補刀 1 點穿透傷、觸發抽牌與費用回退」
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：元素 thunder、框色 red 按信號／超頻定版。 */
export const dc01OverclockSignal = createOmniCardFace({
  cardId: 'DC01-032',
  chapterId: 'CH01',
  name: '超頻信號',
  type: 'spell',
  rarity: 'common',
  element: 'thunder',
  color: 'red',
  faction: '奧林帕斯',
  costCpu: 1,
  costDataThreads: 0,
  keywords: ['piercing'],
  effectId: 'EFFECT_OVERCLOCK_SIGNAL',
  rulesText: '對目標造成 1 點穿透傷害；觸發時抽一張牌並返還 1 點費用。',
  tags: ['法術', '穿透'],
  status: 'draft',
  version: '2.0.0'
});

// ────────────────────────────────────────
// DC01-041 零度封閉網
// 原始：陷阱 Trap / R / 2 費 /「代碼阻斷」
// 陷阱語義：蓋放的隱藏卡，由對手行動觸發；觸發後揭示並結算效果。
// 陷阱卡無攻 / 防 / 忠誠度。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：元素 space、框色 blue、關鍵字 shroud、trigger attack 按陷阱語義定版；費用 2、稀有度 rare 為原始數據。 */
export const dc01ZeroSeal = createOmniCardFace({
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
});

// ────────────────────────────────────────
// DC01-051 新亞歷山大特區
// 原始：環境 Field / R / 2 費 /「雨夜石階」
// 環境語義：持續影響全場的地形／場域卡；進場後常駐生效，
// 以 trigger passive 表示，不隨回合重置。
// 環境卡無攻 / 防 / 忠誠度。
// ────────────────────────────────────────

/** 本書定版（2026-12-11）：元素 space、框色 golden、trigger passive 按環境語義定版；費用 2、稀有度 rare 為原始數據。 */
export const dc01NewAlexandria = createOmniCardFace({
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
});

// ────────────────────────────────────────
// 牌套匯總（不含已為 v2 範例卡的 DC01-001）
// ────────────────────────────────────────

export const dc01Cards: OmniCardFace[] = [
  dc01Athena,
  dc01Apollo,
  dc01Ares,
  dc01Hades,
  dc01Poseidon,
  dc01Hestia,
  dc01MercuryPioneer,
  dc01CipherApprentice,
  dc01HermesAwakened,
  dc01CaduceusStaff,
  dc01SealedBriefcase,
  dc01SpacetimePass,
  dc01OverclockSignal,
  dc01ZeroSeal,
  dc01NewAlexandria
];

console.log(
  `✅ DC01「維度信使」牌套已載入：${dc01Cards.length} 張（另有 DC01-001 為既有 v2 範例卡）`
);
