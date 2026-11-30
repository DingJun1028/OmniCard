export const ValidationErrorCode = {
  GateIdInvalid: "GATE_ID_INVALID",
  GateIdCategoryInvalid: "GATE_ID_CATEGORY_INVALID",
  GateIdSourceInvalid: "GATE_ID_SOURCE_INVALID",
  GateIdTurnInvalid: "GATE_ID_TURN_INVALID",
  GateIdSequenceInvalid: "GATE_ID_SEQUENCE_INVALID",
  GateIdCreateInvalid: "GATE_ID_CREATE_INVALID",
  ChoiceTreeDuplicateGate: "CHOICE_TREE_DUPLICATE_GATE",
  ChoiceTreeUnknownParent: "CHOICE_TREE_UNKNOWN_PARENT",
  ChoiceTreeUnknownChild: "CHOICE_TREE_UNKNOWN_CHILD",
  ChoiceTreeInconsistentLink: "CHOICE_TREE_INCONSISTENT_LINK",
  ChoiceTreeCycle: "CHOICE_TREE_CYCLE",
  FixtureInvalid: "FIXTURE_INVALID",
  FixtureSchemaInvalid: "FIXTURE_SCHEMA_INVALID"
} as const;

export type ValidationErrorCodeValue =
  (typeof ValidationErrorCode)[keyof typeof ValidationErrorCode];

export interface ValidationErrorLocation {
  file?: string;
  line?: number;
  column?: number;
  pointer?: string;
  path?: string;
}

export interface ValidationErrorInit {
  code: ValidationErrorCodeValue | string;
  title: string;
  message: string;
  details?: Record<string, unknown>;
  location?: ValidationErrorLocation;
}

export class ValidationError extends Error {
  readonly code: string;
  readonly title: string;
  readonly details: Record<string, unknown>;
  readonly location?: ValidationErrorLocation;

  constructor(init: ValidationErrorInit) {
    super(init.message);
    this.name = "ValidationError";
    this.code = init.code;
    this.title = init.title;
    this.details = init.details ?? {};
    if (init.location !== undefined) {
      this.location = init.location;
    }
  }
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}
