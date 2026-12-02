# @junaikey/choice-gate

Typed choice gate IDs, choice trees, validation, cycle detection, git-compatible diffs and GitHub reporting for TCG, choice trees, timelines, workflows, dialogue trees and runtime event systems.

## Gate ID format

```text
GATE::<CATEGORY>::<SOURCE>::<TURN>::<SEQ>
```

Examples:

```text
GATE::EMBARGO::DC01-001::12::001
GATE::TIMELINE::OMEGA::5::002
GATE::ARTIFACT_REPLACE::DC01-022::7::003
```

## Core types

```ts
type ChoiceGateId = string & { readonly __brand: "ChoiceGateId" };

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

```ts
import {
  createChoiceGateId,
  normalizeGatePart,
  normalizeSourceId,
  normalizeGateId,
  parseChoiceGateId,
  validateChoiceGateId,
  assertChoiceGateId,
  validateChoiceTree,
  detectChoiceCycle,
  ChoiceGateStack,
  pushChoiceGate,
  peekChoiceGate,
  popChoiceGate,
  createContextDiff,
  formatGitHubError,
  renderGitHubSummary,
  createGateReport,
  ValidationError,
  ValidationErrorCode
} from "@junaikey/choice-gate";

const gateId = createChoiceGateId({
  category: "embargo",
  sourceId: "dc01-001",
  turn: 12,
  sequence: 1
});
// => "GATE::EMBARGO::DC01-001::12::001"
```

## OmniCard game

This repository also contains the **OmniCard** TCG game logic built on choice-gate:

- [game/README.md](game/README.md) — game engine, card pools (DC01 / DC02), collection system
- [game/PLAYER-MANUAL.md](game/PLAYER-MANUAL.md) — player manual (win/lose conditions, turn structure, economy, keywords)
- [game/design/](game/design) — worldview and card design source documents

Game sources and tests (`game/`) are covered by `npm run typecheck:test`, `npm run test` and `npm run coverage`.

## Development

```bash
npm ci
npm run typecheck
npm run typecheck:test
npm run test
npm run coverage
npm run build
npm run check:npmrc
npm run check:lockfile
npm run check:version
```

## License

MIT
