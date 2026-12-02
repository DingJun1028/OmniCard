import { ValidationError } from "../errors/validation-error.js";

const GATE_PART_PATTERN = /^[A-Z0-9]+(?:_[A-Z0-9]+)*$/;

export function normalizeGatePart(part: string): string {
  if (typeof part !== "string") {
    throw new ValidationError({
      code: "INVALID_GATE_PART_TYPE",
      title: "Invalid gate part type",
      message: "Gate part must be a string.",
      details: { received: typeof part }
    });
  }
  const normalized = part.trim().toUpperCase().replace(/\s+/g, "_");
  if (!GATE_PART_PATTERN.test(normalized)) {
    throw new ValidationError({
      code: "INVALID_GATE_PART",
      title: "Invalid gate part",
      message: `Gate part "${part}" cannot be normalized to a valid category. Allowed: A-Z, 0-9, single underscores between segments.`,
      details: { input: part, normalized }
    });
  }
  return normalized;
}
