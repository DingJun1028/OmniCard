import {
  assertChoiceGateId,
  createChoiceGateId,
  createContextDiff,
  detectChoiceCycle,
  normalizeGateId,
  parseChoiceGateId,
  validateChoiceGateId,
  validateChoiceTree
} from "../dist/index.js";

const id = createChoiceGateId({ category: "embargo", sourceId: "dc01-001", turn: 12, sequence: 1 });
assertChoiceGateId(id);
if (id !== "GATE::EMBARGO::DC01-001::12::001") {
  throw new Error(`unexpected gate id: ${id}`);
}
if (normalizeGateId("  GATE::TIMELINE::OMEGA::5::007  ") !== "GATE::TIMELINE::OMEGA::5::007") {
  throw new Error("normalizeGateId mismatch");
}
const parsed = parseChoiceGateId(id);
if (parsed.category !== "EMBARGO" || parsed.source.id !== "DC01-001" || parsed.turn !== 12 || parsed.sequence !== 1) {
  throw new Error("parseChoiceGateId mismatch");
}

const root = createChoiceGateId({ category: "CARD_PLAY", sourceId: "OMNI-001", turn: 1, sequence: 1 });
const child = createChoiceGateId({ category: "CARD_PLAY", sourceId: "OMNI-001", turn: 1, sequence: 2 });
const tree = [
  { gateId: root, childGateIds: [child] },
  { gateId: child, parentGateId: root, childGateIds: [] }
];
if (validateChoiceTree(tree).length !== 0) {
  throw new Error("validateChoiceTree should accept a consistent tree");
}
const cyclic = [
  { gateId: root, childGateIds: [child] },
  { gateId: child, parentGateId: root, childGateIds: [root] }
];
if (detectChoiceCycle(cyclic) === null) {
  throw new Error("detectChoiceCycle should find the cycle");
}
if (validateChoiceGateId("nope").length === 0) {
  throw new Error("validateChoiceGateId should reject invalid ids");
}

const diff = createContextDiff("alpha\nbeta\n", "alpha\nBETA\n", {
  beforePath: "a.txt",
  afterPath: "b.txt"
});
if (!diff.includes("diff --git a/a.txt b/b.txt") || !diff.includes("-beta") || !diff.includes("+BETA")) {
  throw new Error("createContextDiff output mismatch");
}

console.log("smoke-dist: OK");
console.log(`  gate id : ${id}`);
console.log(`  parsed  : category=${parsed.category} source=${parsed.source.id} turn=${parsed.turn} seq=${parsed.sequence}`);
console.log("  diff    :");
process.stdout.write(diff.split("\n").map((line) => `    ${line}\n`).join(""));
