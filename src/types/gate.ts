import type { ChoiceGateId } from "./gate-id.js";

export interface ChoiceGate {
  gateId: ChoiceGateId;
  parentGateId?: ChoiceGateId;
  childGateIds: ChoiceGateId[];
}
