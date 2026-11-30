import { Type, type Static } from "@sinclair/typebox";
import { Value, type ValueError } from "@sinclair/typebox/value";
import { ValidationError, ValidationErrorCode, type ValidationErrorLocation } from "../errors/validation-error.js";
import { pointerToLocation, type JsonSourceMap } from "./source-map.js";

export const DiffFixtureSchema = Type.Object(
  {
    name: Type.String({ minLength: 1 }),
    gitCompatible: Type.Boolean(),
    contextLines: Type.Integer({ minimum: 0, maximum: 1000 })
  },
  { additionalProperties: false }
);

export type DiffFixture = Static<typeof DiffFixtureSchema>;

export function validateDiffFixture(value: unknown): DiffFixture {
  const errors = [...Value.Errors(DiffFixtureSchema, value)];
  if (errors.length === 0) {
    return value as DiffFixture;
  }
  const first = errors[0];
  throw new ValidationError({
    code: ValidationErrorCode.FixtureSchemaInvalid,
    title: "Invalid Diff Fixture",
    message: first?.message ?? "Fixture does not match DiffFixtureSchema",
    details: {
      errors: errors.map((error) => ({ path: error.path, message: error.message }))
    }
  });
}

export function typeboxErrorsToValidationErrors(
  errors: readonly ValueError[],
  sourceMap?: JsonSourceMap,
  file?: string
): ValidationError[] {
  return errors.map((error) => {
    const location: ValidationErrorLocation = { pointer: error.path };
    if (file !== undefined) {
      location.file = file;
    }
    if (sourceMap !== undefined) {
      const position = pointerToLocation(sourceMap, error.path);
      if (position !== undefined) {
        location.line = position.line;
        location.column = position.column;
      }
    }
    return new ValidationError({
      code: ValidationErrorCode.FixtureSchemaInvalid,
      title: "Diff Fixture Schema Error",
      message: error.message,
      details: { path: error.path },
      location
    });
  });
}
