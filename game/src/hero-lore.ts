/**
 * 十大英雄主神的史詩傳說（DC05 LORE）。
 * 每位主神對應一個陣營（見 factions.ts 的 heroGodId）。
 */
export interface HeroLoreEntry {
  cardId: string;
  godName: string;
  title: string;
  lore: string;
}

export const HERO_LORE: readonly HeroLoreEntry[] = [
  {
    cardId: "DC05-001",
    godName: "炎帝·Ignis",
    title: "烈焰焚天的開國之神",
    lore: "天地初分之時，世界一片冰原。炎帝 Ignis 自地心破殼而出，肩負第一把火種，焚化了覆蓋大地的永夜寒冰。他立下誓約：火焰只毀滅阻礙生機之物，絕不焚燒無辜。後世赤焰陣營的子民相信，只要心中有火，便不懼黑暗。"
  },
  {
    cardId: "DC05-002",
    godName: "海神·Tide",
    title: "潮汐深處的生命母親",
    lore: "海神 Tide 是所有江河湖海的母親。傳說他曾在深淵中沉睡千年，夢境化作洋流，喚醒了沉睡的大地。當大陸崩裂、洪水肆虐時，是祂張開潮汐之翼守住了最後的陸地。青海陣營的信徒說：海不會拋棄任何人，祂只是以浪濤為筆，書寫包容。"
  },
  {
    cardId: "DC05-003",
    godName: "雷神·Zeus",
    title: "以雷霆宣判正義的天庭之主",
    lore: "雷神 Zeus 居於九重天之上，手持雷霆之槌。祂不輕易開口，但每一道落雷都是一次正義的宣判。相傳黃雷陣營的初代領袖曾跪在雷雨夜中三天三夜，終於引得一道神雷落於其劍上——從此這把劍斬無不勝。"
  },
  {
    cardId: "DC05-004",
    godName: "林王·Sylvan",
    title: "萬木之冠與生命的守望者",
    lore: "林王 Sylvan 誕生於世界樹的第一片新芽。祂行走過每一片森林，為垂死的古木低語，讓枯枝抽出新綠。綠森陣營相信，生命與成長是最堅定的盾牌——只要根還在，春天就不會遲到。"
  },
  {
    cardId: "DC05-005",
    godName: "劍聖·Blade",
    title: "一劍破萬法的武道極境",
    lore: "劍聖 Blade 曾以一介凡人之軀挑戰天庭，十日十夜劍不離手，終於斬出足以裂天的一劍。此後祂封劍於碧劍峰，立誓：劍只為守護而拔。碧劍陣營的武者每日清晨向東方默禱，便是為了記住那道劃破長夜的劍光。"
  },
  {
    cardId: "DC05-006",
    godName: "星使·Astro",
    title: "星軌之下的智慧掌燈人",
    lore: "星使 Astro 在創世之初親手釘下第一顆星。祂以星軌為棋盤，推演著世界的命運。藍星陣營的學者認為，每個人的一生都對應著一顆星——而星使所做的，只是幫人找到自己的光。"
  },
  {
    cardId: "DC05-007",
    godName: "魅魔·Succubus",
    title: "以慾望為刃的暗夜舞者",
    lore: "魅魔 Succubus 誕生於凡人夢境的最深處，以慾望為食、以誘惑為刃。但祂從不奪人性命，只在暗夜中起舞，讓人看見自己心中最真實的渴望。紫魔陣營有句古話：魔鬼不可怕，不敢面對自己的慾望才可怕。"
  },
  {
    cardId: "DC05-008",
    godName: "死神·Reaper",
    title: "終結與收割的溫柔使者",
    lore: "死神 Reaper 並非邪惡的化身，而是生命的終點侍者。祂手持黑色鐮刀，不是為了收割生命，而是為了讓每一個靈魂都能安然離世。黑死陣營相信：死亡不是句點，而是句號後的新篇章——死神只是那位負責寫下句號的人。"
  },
  {
    cardId: "DC05-009",
    godName: "光明神·Sol",
    title: "日出東方，萬物向光",
    lore: "光明神 Sol 每日駕駛金色戰車自東方升起，把光與溫暖播灑人間。祂立下古老的盟約：只要世上還有一雙眼睛仰望天空，光明就絕不熄滅。橙光陣營的黎明儀式，便是為了迎接祂每日歸來。"
  },
  {
    cardId: "DC05-010",
    godName: "混沌神·Chaos",
    title: "無序之中孕育無限的終極",
    lore: "混沌神 Chaos 是創世之前的原初渦流，既是毀滅也是創造的源頭。祂不許諾任何秩序，卻在無序中孕育了星辰、生命與十大主神本身。黑混陣營的智者說：混沌不是敵人，它是一切可能性的母體——你的終點，可能正是另一個開始。"
  }
];

export function findHeroLore(cardId: string): HeroLoreEntry | undefined {
  return HERO_LORE.find((entry) => entry.cardId === cardId);
}
