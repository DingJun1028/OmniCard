import { spawnSync } from "node:child_process";

export function gitAvailable(): boolean {
  const result = spawnSync("git", ["--version"], { encoding: "utf8" });
  return result.status === 0;
}

export function gitDiffNoIndex(cwd: string, beforeName: string, afterName: string): string {
  const result = spawnSync("git", ["diff", "--no-index", "--no-color", beforeName, afterName], {
    cwd,
    encoding: "utf8"
  });
  if (result.status !== 0 && result.status !== 1) {
    throw new Error(`git diff failed: ${result.stderr}`);
  }
  return result.stdout;
}
