import {
  createChoiceGateId,
  type ChoiceGateId
} from "../../src/index.js";

export const CARD_CATEGORY = "CARD_PLAY";
export const TIMELINE_CATEGORY = "TIMELINE";
export const TIMELINE_SOURCE = "OMEGA";
export const EVENT_CATEGORY = "EVENT";

export function cardGateId(cardId: string, turn: number, sequence: number): ChoiceGateId {
  return createChoiceGateId({
    category: CARD_CATEGORY,
    sourceId: cardId,
    turn,
    sequence
  });
}

export function timelineGateId(turn: number, sequence: number): ChoiceGateId {
  return createChoiceGateId({
    category: TIMELINE_CATEGORY,
    sourceId: TIMELINE_SOURCE,
    turn,
    sequence
  });
}

export function eventGateId(turn: number, sequence: number): ChoiceGateId {
  return createChoiceGateId({
    category: EVENT_CATEGORY,
    sourceId: TIMELINE_SOURCE,
    turn,
    sequence
  });
}
