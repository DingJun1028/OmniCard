import { parse } from "json-source-map";

export type JsonSourceMap = ReturnType<typeof parse>;

export interface SourceLocation {
  line: number;
  column: number;
}

export function parseJsonWithSourceMap(text: string): JsonSourceMap {
  return parse(text);
}

export function pointerToLocation(
  sourceMap: JsonSourceMap,
  pointer: string
): SourceLocation | undefined {
  const entry = sourceMap.pointers[pointer];
  if (entry === undefined) {
    return undefined;
  }
  return {
    line: entry.value.line + 1,
    column: entry.value.column + 1
  };
}
