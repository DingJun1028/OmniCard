import { ValidationError, ValidationErrorCode } from "../../src/index.js";

/**
 * 新手任務鏈：開啟遊戲完成新手任務即獲得新手牌組，後續藉由引導通關獲得更多卡牌。
 */
export interface QuestReward {
  cards?: readonly string[];
  currency?: number;
  shards?: number;
}

export interface QuestDef {
  id: string;
  name: string;
  description: string;
  reward: QuestReward;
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
