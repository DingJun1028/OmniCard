export const GATE_ID_PREFIX = "GATE";

export const GATE_ID_PARTS = 5;

export const GATE_CATEGORY_PATTERN = /^[A-Z][A-Z0-9_]*$/;

export const GATE_SOURCE_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

export const GATE_TURN_PATTERN = /^(?:0|[1-9][0-9]*)$/;

export const GATE_SEQUENCE_PATTERN = /^[0-9]{3}$/;

export const GATE_ID_PATTERN =
  /^GATE::([A-Z][A-Z0-9_]*)::([A-Z0-9]+(?:-[A-Z0-9]+)*)::((?:0|[1-9][0-9]*))::([0-9]{3})$/;

export const MAX_TURN = Number.MAX_SAFE_INTEGER;

export const MAX_SEQUENCE = 999;

export const SEQUENCE_WIDTH = 3;
