export interface EffectToken {
  key: string;
  value: number;
  raw: string;
}

export function parseEffect(effect: string): EffectToken[] {
  const tokens: EffectToken[] = [];
  for (const part of effect.split(",")) {
    const raw = part.trim();
    if (raw === "") {
      continue;
    }
    const idx = raw.indexOf(":");
    const key = (idx === -1 ? raw : raw.slice(0, idx)).trim();
    const rawValue = idx === -1 ? "1" : raw.slice(idx + 1).trim();
    const num = Number(rawValue);
    tokens.push({ key, value: Number.isFinite(num) ? num : 0, raw });
  }
  return tokens;
}