declare module "json-source-map" {
  export interface SourceMapPosition {
    line: number;
    column: number;
    pos: number;
  }
  export interface SourceMapPointer {
    key: SourceMapPosition;
    keyEnd: SourceMapPosition;
    value: SourceMapPosition;
    valueEnd: SourceMapPosition;
  }
  export interface SourceMap {
    pointers: Record<string, SourceMapPointer>;
  }
  export function parse(source: string): SourceMap;
  const jsonSourceMap: { parse: typeof parse };
  export default jsonSourceMap;
}
