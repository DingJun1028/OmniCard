import type { ValidationError } from "../errors/validation-error.js";

function escapeAnnotationData(value: string): string {
  return value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}

function escapeAnnotationProperty(value: string): string {
  return escapeAnnotationData(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
}

export function formatGitHubErrorAnnotation(error: ValidationError): string {
  const properties: string[] = [];
  const location = error.location;
  if (location !== undefined) {
    if (location.file !== undefined) {
      properties.push(`file=${escapeAnnotationProperty(location.file)}`);
    }
    if (location.line !== undefined) {
      properties.push(`line=${location.line}`);
    }
    if (location.column !== undefined) {
      properties.push(`col=${location.column}`);
    }
    if (location.path !== undefined) {
      properties.push(`path=${escapeAnnotationProperty(location.path)}`);
    }
  }
  properties.push(`title=${escapeAnnotationProperty(`${error.code}: ${error.title}`)}`);
  return `::error ${properties.join(",")}::${escapeAnnotationData(error.message)}`;
}

export function formatGitHubAnnotations(errors: readonly ValidationError[]): string[] {
  return errors.map((error) => formatGitHubErrorAnnotation(error));
}
