/**
 * 卡牌熟練度頭銜：出戰場次累積經驗值，達標後晉級。
 * 五級：新手 / 專家 / 楷模 / 大師 / 典範（level 0..4）。
 */
export const PROFICIENCY_RANKS: readonly string[] = ["\u65b0\u624b", "\u5c08\u5bb6", "\u6977\u6a21", "\u5927\u5e2b", "\u5178\u7bc4"];

export function proficiencyRankName(level: number): string {
  const idx = Math.max(0, Math.min(PROFICIENCY_RANKS.length - 1, Math.floor(level)));
  return PROFICIENCY_RANKS[idx]!;
}
