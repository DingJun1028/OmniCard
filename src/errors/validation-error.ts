export interface ValidationErrorLocation {
  file?: string;
  line?: number;
  column?: number;
  path?: string;
}

export interface ValidationErrorOptions {
  code: string;
  title: string;
  message: string;
  details?: Record<string, unknown>;
  location?: ValidationErrorLocation;
  cause?: unknown;
}

export class ValidationError extends Error {
  readonly code: string;
  readonly title: string;
  readonly details: Record<string, unknown> | undefined;
  readonly location: ValidationErrorLocation | undefined;

  constructor(options: ValidationErrorOptions) {
    super(options.message, { cause: options.cause });
    this.name = "ValidationError";
    this.code = options.code;
    this.title = options.title;
    if (options.details !== undefined) {
      this.details = options.details;
    }
    if (options.location !== undefined) {
      this.location = options.location;
    }
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      title: this.title,
      message: this.message,
      details: this.details,
      location: this.location
    };
  }
}

export function isValidationError(value: unknown): value is ValidationError {
  return value instanceof ValidationError;
}
