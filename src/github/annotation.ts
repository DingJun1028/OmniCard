export interface GitHubAnnotationLocation {
  file?: string;
  line?: number;
  column?: number;
  path?: string;
}

function escapeData(value: string): string {
  return value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}

function escapeProperty(value: string): string {
  return escapeData(value).replace(/,/g, "%2C").replace(/:/g, "%3A");
}

export function formatGitHubAnnotation(
  level: "error" | "warning" | "notice",
  message: string,
  location?: GitHubAnnotationLocation
): string {
  const props: string[] = [];
  if (location?.file !== undefined) {
    props.push(`file=${escapeProperty(location.file)}`);
  }
  if (location?.line !== undefined) {
    props.push(`line=${location.line}`);
  }
  if (location?.column !== undefined) {
    props.push(`col=${escapeProperty(String(location.column))}`);
  }
  if (location?.path !== undefined) {
    props.push(`path=${escapeProperty(location.path)}`);
  }
  const prefix = props.length > 0 ? `${props.join(",")}::` : "";
  return `::${level} ${prefix}${escapeData(message)}`;
}

export function formatGitHubError(message: string, location?: GitHubAnnotationLocation): string {
  return formatGitHubAnnotation("error", message, location);
}

export function formatGitHubWarning(message: string, location?: GitHubAnnotationLocation): string {
  return formatGitHubAnnotation("warning", message, location);
}
