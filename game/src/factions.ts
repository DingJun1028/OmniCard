import type { CardColor } from "./types.js";
import { CARD_COLORS } from "./types.js";

/**
 * 十大陣營：每種陣營代表一種元素法色，並與十大英雄主神（DC05）對應；萬能卡牌精靈會化身該陣營的英雄主神指導玩家。
 */
export interface FactionDef {
  id: string;
  color: CardColor;
  name: string;
  heroGodId: string;
  motto: string;
  style: string;
}

export const FACTIONS: readonly FactionDef[] = [
  { id: "FANG-RED", color: "赤", name: "赤燉陣營", heroGodId: "DC05-001", motto: "燃燒之力，破滅一切", style: "aggressive" },
  { id: "FANG-ORANGE", color: "橙", name: "橙光陣營", heroGodId: "DC05-009", motto: "光明普照，治療之光", style: "balanced" },
  { id: "FANG-YELLOW", color: "黃", name: "黃雷陣營", heroGodId: "DC05-003", motto: "雷霆轟擊，快速制勝", style: "aggressive" },
  { id: "FANG-GREEN", color: "綠", name: "綠森陣營", heroGodId: "DC05-004", motto: "生命與成長，穩定如山", style: "defensive" },
  { id: "FANG-CYAN", color: "青", name: "青海陣營", heroGodId: "DC05-002", motto: "潮海深闊，活力不息", style: "balanced" },
  { id: "FANG-TEAL", color: "碧", name: "碧劍陣營", heroGodId: "DC05-005", motto: "劍必永決，必勝一劍", style: "aggressive" },
  { id: "FANG-BLUE", color: "藍", name: "藍星陣營", heroGodId: "DC05-006", motto: "星辰如纔，智慧為定", style: "resource" },
  { id: "FANG-INDIGO", color: "靛", name: "靛混沌陣營", heroGodId: "DC05-010", motto: "混沌為境，归之无無", style: "tricky" },
  { id: "FANG-PURPLE", color: "紫", name: "紫魔陣營", heroGodId: "DC05-007", motto: "魔性誩，奠夺生命與資源", style: "tricky" },
  { id: "FANG-BLACK", color: "黑", name: "黑死陣營", heroGodId: "DC05-008", motto: "死神召喚，收割生命", style: "aggressive" }
];

export function findFaction(colorOrId: string): FactionDef | undefined {
  const n = colorOrId.trim();
  return FACTIONS.find((f) => f.id === n.toUpperCase() || f.color === n || f.name.includes(n));
}

export function factionOfColor(color: CardColor): FactionDef | undefined {
  return FACTIONS.find((f) => f.color === color);
}

export function allFactions(): readonly FactionDef[] {
  return FACTIONS;
}

export function assertFactionCoverage(): void {
  const colors = new Set(FACTIONS.map((f) => f.color));
  for (const c of CARD_COLORS) {
    if (!colors.has(c)) {
      throw new Error("faction missing color " + c);
    }
  }
}
