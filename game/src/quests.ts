import { ValidationError, ValidationErrorCode } from "../../src/index.js";

/**
 * 新手任務鏈：開啟遊戲完成新手任務即獲得新手牌組，後續藉由引導通關獲得更多卡牌。
 */
export interface QuestReward {
  cards?: readonly string[];
  currency?: number;
  shards?: number;
}

export type QuestConditionKind = "damage" | "draw" | "embargo" | "win" | "play" | "upgrade" | "gacha";

export interface QuestDef {
  id: string;
  name: string;
  description: string;
  reward: QuestReward;
  condition?: { kind: QuestConditionKind; target: number };
}

export const STARTER_DECK: readonly string[] = ["OMNI-001", "OMNI-002", "OMNI-003", "DC03-001", "DC03-005"];

export const NEWBIE_QUESTS: readonly QuestDef[] = [
  {
    id: "NEWBIE-001",
    name: "開啟遊戲",
    description: "完成新手任務，獲得一套新手牌組",
    reward: { cards: STARTER_DECK, currency: 100 }
  },
  {
    id: "NEWBIE-002",
    name: "首次引導通關",
    description: "通關第 1 關（引導模式）",
    reward: { currency: 100, shards: 2 }
  },
  {
    id: "NEWBIE-003",
    name: "收藏家之路",
    description: "累積擁有 8 張卡牌",
    reward: { shards: 4 }
  }
];

export function findQuest(questId: string): QuestDef {
  const normalized = questId.trim().toUpperCase();
  const quest = NEWBIE_QUESTS.find((q) => q.id === normalized);
  if (quest === undefined) {
    throw new ValidationError({
      code: ValidationErrorCode.GateIdInvalid,
      title: "Unknown Quest",
      message: `Unknown quest: ${questId}`,
      details: { questId }
    });
  }
  return quest;
}

const DAILY_POOL: readonly QuestDef[] = [
  { id: "DAILY-DMG", name: "每日輸出", description: "累計造成 20 傷害", reward: { currency: 60 }, condition: { kind: "damage", target: 20 } },
  { id: "DAILY-DRAW", name: "每日博學", description: "累計抽 10 張牌", reward: { currency: 40, shards: 1 }, condition: { kind: "draw", target: 10 } },
  { id: "DAILY-EMBARGO", name: "每日封鎖", description: "累計封終 3 層", reward: { shards: 2 }, condition: { kind: "embargo", target: 3 } },
  { id: "DAILY-WIN", name: "每日一勝", description: "贏得 1 場對局", reward: { currency: 100 }, condition: { kind: "win", target: 1 } },
  { id: "DAILY-PLAY", name: "每日出牌", description: "打出 5 張卡牌", reward: { currency: 50 }, condition: { kind: "play", target: 5 } },
  { id: "DAILY-UPGRADE", name: "每日鍛煉", description: "升級 2 次聖物", reward: { currency: 80, shards: 2 }, condition: { kind: "upgrade", target: 2 } },
  { id: "DAILY-GACHA", name: "每日聖典抽", description: "進行 1 次十連抽", reward: { currency: 60, shards: 1 }, condition: { kind: "gacha", target: 1 } },
];

/** 依日期種子每日輪換 3 個每日任務（可重複完成領獎）。 */
export function dailyQuests(daySeed: number): QuestDef[] {
  let x = daySeed >>> 0;
  const rng = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  const pool = [...DAILY_POOL];
  const picked: QuestDef[] = [];
  for (let i = 0; i < 3 && pool.length > 0; i += 1) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    picked.push(pool.splice(idx, 1)[0]!);
  }
  return picked.map((quest) => ({ ...quest, id: `D${daySeed}-${quest.id}` }));
}
