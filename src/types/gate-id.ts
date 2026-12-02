export const CHOICE_GATE_ID_BRAND = "ChoiceGateId" as const;

export type ChoiceGateId = string & {
  readonly __brand: typeof CHOICE_GATE_ID_BRAND;
};

export function isChoiceGateId(value: unknown): value is ChoiceGateId {
  return typeof value === "string" && value.startsWith("GATE::");
}
