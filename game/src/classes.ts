/**
 * 英雄職業（轉职）：開局或可選擇，永久答納加成。
 */
export interface HeroClassDef {
  id: string;
  name: string;
  description: string;
  hpBonus: number;
  manaBonus: number;
  damageBonus: number;
}

export const HERO_CLASSES: readonly HeroClassDef[] = [
  { id: "warrior", name: "戰士", description: "+5 HP，+1 傷害", hpBonus: 5, manaBonus: 0, damageBonus: 1 },
  { id: "mage", name: "法師", description: "+2 法力上限", hpBonus: 0, manaBonus: 2, damageBonus: 0 },
  { id: "rogue", name: "盜賊", description: "+2 HP，+1 法力，+1 傷害", hpBonus: 2, manaBonus: 1, damageBonus: 1 }
];

export function findHeroClass(id: string): HeroClassDef | undefined {
  const n = id.trim().toLowerCase();
  return HERO_CLASSES.find((c) => c.id === n);
}
