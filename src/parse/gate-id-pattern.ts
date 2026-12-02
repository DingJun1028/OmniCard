export const GATE_ID_PATTERN =
  /^GATE::([A-Z0-9]+(?:_[A-Z0-9]+)*)::([A-Z0-9]+(?:-[A-Z0-9]+)*)::(\d+)::(\d+)$/;

export const GATE_ID_PREFIX = "GATE::";

export function padSequence(sequence: number): string {
  return String(sequence).padStart(3, "0");
}
