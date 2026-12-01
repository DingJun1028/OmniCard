import { pathToFileURL } from "node:url";
import { findCardDefAny } from "./deck.js";
import { OmniCardGame, type OmniCardGameOptions } from "./engine.js";
import type { GameStatus, OmniCardSnapshot } from "./types.js";

export interface DemoResult {
  status: GameStatus;
  turns: number;
  log: string[];
  snapshot: OmniCardSnapshot;
}

export interface DemoOptions extends OmniCardGameOptions {
  maxTurns?: number;
  playsPerTurn?: number;
}

export function autoPlay(game: OmniCardGame, maxTurns: number, playsPerTurn: number): void {
  while (game.snapshot().status === "in_progress" && game.currentTurn < maxTurns) {
    game.startTurn();
    game.advancePhase();
    for (let played = 0; played < playsPerTurn; played++) {
      const mana = game.currentMana;
      const cardId = game.handCards.find((id) => {
        const def = findCardDefAny(id);
        return def !== undefined && def.cost <= mana;
      });
      if (cardId === undefined) {
        break;
      }
      try {
        game.playCard(cardId, [1]);
      } catch {
        break;
      }
    }
    game.advancePhase();
    game.advancePhase();
  }
}

export function runDemo(options?: DemoOptions): DemoResult {
  const maxTurns = options?.maxTurns ?? 20;
  const playsPerTurn = options?.playsPerTurn ?? 2;
  const game = new OmniCardGame({
    startingMana: 3,
    maxMana: 8,
    deckSize: 12,
    deckSeed: 7,
    enemyBehavior: "aggressive",
    enemyAttackPower: 3,
    enemyAttackEveryTurns: 2,
    ...options
  });

  autoPlay(game, maxTurns, playsPerTurn);

  const snapshot = game.snapshot();
  return {
    status: snapshot.status,
    turns: game.currentTurn,
    log: [...game.eventLog],
    snapshot
  };
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const result = runDemo();
  for (const line of result.log) {
    console.log(line);
  }
  console.log(`\n結果：${result.status}（${result.turns} 回合）`);
  console.log(
    `玩家 HP ${result.snapshot.hp} / 敵方 HP ${result.snapshot.enemyHp} / 法力 ${result.snapshot.mana}`
  );
  console.log(
    `出牌 ${result.snapshot.playedGateIds.length} 次，決策路徑深度 ${result.snapshot.activePath.length}`
  );
}
