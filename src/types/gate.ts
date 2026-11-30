declare const choiceGateIdBrand: unique symbol;

export type ChoiceGateId = string & {
  readonly [choiceGateIdBrand]: "ChoiceGateId";
};

export interface ChoiceGate {
  gateId: ChoiceGateId;
  parentGateId?: ChoiceGateId;
  childGateIds: ChoiceGateId[];
}

export interface ParsedGateIdSource {
  id: string;
}

export interface ParsedGateId {
  raw: ChoiceGateId;
  category: string;
  source: ParsedGateIdSource;
  turn: number;
  sequence: number;
}

export function brandChoiceGateId(value: string): ChoiceGateId {
  return value as ChoiceGateId;
}
