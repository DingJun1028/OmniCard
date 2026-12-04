/**
 * 成就徽章：構築向長線目標，達成後本局所有傷害 +config.achievementDamageBonus（每枚）。
 */
export interface AchievementDef {
  id: string;
  name: string;
  description: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: "ACH-WIN-01", name: "\u9996\u52dd", description: "\u8d0f\u4e0b\u9996\u5834\u52dd\u5229" },
  { id: "ACH-EMBARGO-04", name: "\u901a\u8a0a\u6c38\u7d42", description: "\u55ae\u5834\u5c01\u7d42\u9054 4 \u5c64" },
  { id: "ACH-COMEBACK", name: "\u9006\u8f49", description: "\u843d\u5f8c 10 \u8840\u7ffb\u76e4\u52dd" },
  { id: "ACH-EXP-04", name: "終烉征服者", description: "完成終極遠徵 EXP-04" },
  { id: "ACH-CANON-12", name: "聖典收藏家", description: "集齊全部 12 張 OMNI-CANON 聖典卡牌" },
  { id: "ACH-ALL", name: "成就大師", description: "集齊所有其他成就徽章" },
  { id: "ACH-FANG", name: "結盟", description: "選擇一個陣營，精靈化身該陣營主神" },
  { id: "ACH-FANG-03", name: "陣營忠誠", description: "以所選陣營色色得 3 場勝利" },
  { id: "ACH-DC06-ALL", name: "巡梪大成", description: "集齊全部 4 張 DC06 巡梪系列卡牌" },
  { id: "ACH-EXP-06", name: "覺醒審判", description: "完成終極覺醒審判 EXP-06" },
  { id: "ACH-DC07-ALL", name: "回聲大成", description: "集齊全部 4 張 DC07 回聲系列卡牌" },
  { id: "ACH-DC08-ALL", name: "星環大成", description: "集齊全部 9 張 DC08 星環回廊卡牌" },
  { id: "ACH-EXP-07", name: "星環遠征", description: "完成終極星環遠征 EXP-07" },
  { id: "ACH-DC09-ALL", name: "燼痕大成", description: "集齊全部 9 張 DC09 燼痕港卡牌" },
  { id: "ACH-EXP-08", name: "燼痕港遠征", description: "完成終極燼痕港遠征 EXP-08" },
  { id: "ACH-DC10-ALL", name: "霜息大成", description: "集齊全部 9 張 DC10 霜息谷卡牌" },
  { id: "ACH-DC11-ALL", name: "雷鳴大成", description: "集齊全部 9 張 DC11 雷鳴澤卡牌" },
  { id: "ACH-EXP-09", name: "霜息谷遠征", description: "完成終極霜息谷遠征 EXP-09" },
  { id: "ACH-EXP-10", name: "雷鳴澤遠征", description: "完成終極雷鳴澤遠征 EXP-10" },
  { id: "ACH-DC12-ALL", name: "幽林大成", description: "集齊全部 9 張 DC12 幽林深淵卡牌" },
  { id: "ACH-EXP-11", name: "幽林深淵遠征", description: "完成終極幽林深淵遠征 EXP-11" },
  { id: "ACH-DC13-ALL", name: "琉璃大成", description: "集齊全部 9 張 DC13 琉璃海灣卡牌" },
  { id: "ACH-EXP-12", name: "琉璃海灣遠征", description: "完成終極琉璃海灣遠征 EXP-12" },
];

export function findAchievement(id: string): AchievementDef | undefined {
  const n = id.trim().toUpperCase();
  return ACHIEVEMENTS.find((a) => a.id === n);
}
