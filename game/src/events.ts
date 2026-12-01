export interface GameEvent {
  eventId: string;
  name: string;
  effect: string;
}

export const EVENT_TABLE: readonly GameEvent[] = [
  { eventId: "EVT-001", name: "星環庇佑", effect: "armor:4" },
  { eventId: "EVT-002", name: "流星雨", effect: "damage:4" },
  { eventId: "EVT-003", name: "迷霧侵襲", effect: "imbalance:0.2" },
  { eventId: "EVT-004", name: "星塵恩賜", effect: "draw:1,mana:1" },
  { eventId: "EVT-005", name: "回響", effect: "entropy:2" },
  { eventId: "EVT-006", name: "星光祝福", effect: "heal:3" }
];

export function pickEvent(tier: number): GameEvent {
  const index =
    (((tier - 1) % EVENT_TABLE.length) + EVENT_TABLE.length) % EVENT_TABLE.length;
  const event = EVENT_TABLE[index];
  if (event === undefined) {
    throw new RangeError(`no event for tier ${String(tier)}`);
  }
  return event;
}
