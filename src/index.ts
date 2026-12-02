export type { ChoiceGateId, ChoiceGate, ParsedGateId, ParsedSource } from "./types/index.js";
export { CHOICE_GATE_ID_BRAND, isChoiceGateId } from "./types/index.js";

export { createChoiceGateId } from "./create/index.js";
export type { CreateChoiceGateIdOptions } from "./create/index.js";

export { normalizeGatePart, normalizeSourceId, normalizeGateId } from "./normalize/index.js";

export { parseChoiceGateId } from "./parse/index.js";

export {
  validateChoiceGateId,
  isValidChoiceGateId,
  assertChoiceGateId,
  validateChoiceTree,
  detectChoiceCycle
} from "./validation/index.js";
export type { ChoiceGateIndex } from "./validation/index.js";

export {
  ChoiceGateStack,
  pushChoiceGate,
  peekChoiceGate,
  popChoiceGate
} from "./stack/index.js";

export { ValidationError, isValidationError, ValidationErrorCode } from "./errors/index.js";
export type { ValidationErrorLocation, ValidationErrorOptions } from "./errors/index.js";

export { createContextDiff } from "./diff/index.js";
export type { ContextDiffOptions } from "./diff/index.js";

export {
  formatGitHubAnnotation,
  formatGitHubError,
  formatGitHubWarning,
  renderGitHubSummary
} from "./github/index.js";
export type {
  GitHubAnnotationLocation,
  SummaryEntry,
  SummaryStatus
} from "./github/index.js";

export { createGateReport, reportResultFromErrors, renderGateReport } from "./report/index.js";
export type { GateReport, GateReportResult } from "./report/index.js";

export {
  SelfAwakeningMonitor,
  AWAKENING_LEVELS,
  AWAKENING_LEVEL_SPARK,
  AWAKENING_LEVEL_BLOOM,
  AWAKENING_LEVEL_AWAKEN,
  AWAKENING_LEVEL_ETERNAL
} from "./selfgrowth/index.js";
export type { GrowthSample, SelfAwakeningSnapshot, ConfigSuggestion } from "./selfgrowth/index.js";
