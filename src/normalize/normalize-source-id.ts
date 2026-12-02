import { ValidationError } from "../errors/validation-error.js";

const SOURCE_ID_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

export function normalizeSourceId(sourceId: string): string {
  if (typeof sourceId !== "string") {
    throw new ValidationError({
      code: "INVALID_SOURCE_ID_TYPE",
      title: "Invalid source id type",
      message: "Source id must be a string.",
      details: { received: typeof sourceId }
    });
  }
  const normalized = sourceId.trim().toUpperCase();
  if (!SOURCE_ID_PATTERN.test(normalized)) {
    throw new ValidationError({
      code: "INVALID_SOURCE_ID",
      title: "Invalid source id",
      message: `Source id "${sourceId}" cannot be normalized to a valid source. Allowed: A-Z, 0-9, hyphens between segments.`,
      details: { input: sourceId, normalized }
    });
  }
  return normalized;
}
