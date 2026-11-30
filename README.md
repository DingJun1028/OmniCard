# OmniCard

萬能卡牌

---

# @junaikey/choice-gate

[![CI](https://github.com/DingJun1028/OmniCard/actions/workflows/ci.yml/badge.svg)](https://github.com/DingJun1028/OmniCard/actions/workflows/ci.yml)

`v1.0.0` — 型別安全的 Choice Gate 函式庫，用於 TCG、Choice Tree、Timeline System、Workflow、Dialogue Tree 與 Runtime Event System。

核心能力：Gate ID、Choice Tree、Parent / Child、Validation、Cycle Detection、Git Compatible Diff、GitHub Summary、Type Safety。

## 安裝

```bash
npm install @junaikey/choice-gate
```

需求：Node.js ≥ 20，TypeScript 5.x。

## Gate ID 格式

```text
GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>
```

```text
GATE::EMBARGO::DC01-001::12::001
GATE::TIMELINE::OMEGA::5::002
GATE::ARTIFACT_REPLACE::DC01-022::7::003
```

- `CATEGORY`：`[A-Z][A-Z0-9_]*`
- `SOURCE`：`[A-Z0-9]+(-[A-Z0-9]+)*`
- `TURN`：非負整數（不含前導零）
- `SEQ`：恰為 3 位數字（`000`–`999`，補零）

## 核心型別

```ts
import type { ChoiceGateId, ChoiceGate, ParsedGateId } from "@junaikey/choice-gate";

type ChoiceGateId = string & { readonly [brand]: "ChoiceGateId" }; // 品牌型別

interface ChoiceGate {
  gateId: ChoiceGateId;
  parentGateId?: ChoiceGateId;
  childGateIds: ChoiceGateId[];
}

interface ParsedGateId {
  raw: ChoiceGateId;
  category: string;
  source: { id: string };
  turn: number;
  sequence: number;
}
```

## API

### Create

```ts
import { createChoiceGateId } from "@junaikey/choice-gate";

const id = createChoiceGateId({
  category: "embargo",      // 會正規化為 EMBARGO
  sourceId: "dc01 001",      // 會正規化為 DC01-001
  turn: 12,
  sequence: 1                // 會補零為 001
});
// => "GATE::EMBARGO::DC01-001::12::001"
```

### Normalize

```ts
normalizeGatePart("artifact replace"); // "ARTIFACT_REPLACE"
normalizeSourceId("dc01 001");         // "DC01-001"
normalizeGateId("gate::embargo::dc01 001::012::7");
// => "GATE::EMBARGO::DC01-001::12::007"
```

### Validation / Parse

```ts
validateChoiceGateId(id);   // ValidationError[]（合法時為 []）
assertChoiceGateId(id);     // asserts id is ChoiceGateId，非法時丟出 ValidationError
isChoiceGateId(id);         // type guard
parseChoiceGateId(id);      // => ParsedGateId
validateChoiceTree(gates);  // Tree 結構驗證（重複、未知 parent/child、連結不一致、cycle）
detectChoiceCycle(gates);   // => ChoiceGateId[] | null
```

### Stack

```ts
pushChoiceGate(stack, gate);
peekChoiceGate(stack); // => ChoiceGate | undefined
popChoiceGate(stack);  // => ChoiceGate | undefined
```

### Diff Engine（Git Compatible）

```ts
import { createContextDiff } from "@junaikey/choice-gate";

const diff = createContextDiff(beforeText, afterText, {
  contextLines: 3,
  beforePath: "before.txt",
  afterPath: "after.txt"
});
```

輸出與 `git diff --no-index` 逐字元一致（含 `index <blob>..<blob> 100644`、多個 hunks、`@@ ... @@` section heading、`\ No newline at end of file`）。測試會直接呼叫 `git diff --no-index` 比對（git 不存在時自動 skip）。

### Fixture Schema（TypeBox + json-source-map）

```ts
import { DiffFixtureSchema, typeboxErrorsToValidationErrors } from "@junaikey/choice-gate";
import { Value } from "@sinclair/typebox/value";

const errors = [...Value.Errors(DiffFixtureSchema, data)];
const validationErrors = typeboxErrorsToValidationErrors(errors, sourceMap, "fixture.json");
// 每個 ValidationError 带有 location：file / line / column / pointer
```

fixture 結構：

```text
tests/fixtures/<name>/
  fixture.json   // { "name": "...", "gitCompatible": true, "contextLines": 3 }
  before.txt
  after.txt
```

### ValidationError

```ts
class ValidationError extends Error {
  code: string;       // 例如 "GATE_ID_INVALID"
  title: string;
  message: string;    // 繼承自 Error
  details: Record<string, unknown>;
  location?: { file?: string; line?: number; column?: number; pointer?: string; path?: string };
}
```

### GitHub Annotation / Summary

```ts
import { formatGitHubErrorAnnotation, renderGitHubSummary, appendGitHubSummary } from "@junaikey/choice-gate";

formatGitHubErrorAnnotation(error);
// ::error file=...,line=...,col=...,path=...,title=...::message

renderGitHubSummary([
  { name: "typecheck", status: "pass" },               // ✅ PASS
  { name: "git diff", status: "fail", diff, errors },   // ❌ FAIL（含 <details> 與 ```diff 區塊）
  { name: "git compat", status: "skip" }                // ⏭️ SKIP
]);

appendGitHubSummary(entries); // 附加到 $GITHUB_STEP_SUMMARY（有設定時）
```

## 開發

```bash
npm ci
npm run typecheck        # tsc --noEmit（src）
npm run typecheck:test   # tsc --noEmit（src + tests，含型別測試）
npm run test             # vitest run
npm run coverage         # vitest run --coverage
npm run build            # tsc -p tsconfig.json -> dist/
node scripts/check-npmrc.mjs
node scripts/check-lockfile.mjs
node scripts/check-release-version.mjs   # package.json version === 最新 git tag
```

## CI / 發布

- `ci.yml`：push / PR 觸發 —— `npm ci` → npmrc → lockfile → version → typecheck → typecheck:test → test → coverage → build
- `release.yml`：推送 `v*` tag —— 驗證版本後建立 GitHub Release
- `publish.yml`：Release published —— `npm publish --provenance --access public`（npm Trusted Publishing，不需 token）

## 授權

MIT © junaikey
