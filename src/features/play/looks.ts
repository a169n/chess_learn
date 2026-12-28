// What the engine sees in the positions of a game while it is played, for "Are you sure?". The
// position before the learner's move is looked at while they think, so that after the move only
// one short look is left. Each is asked for once, however often it is needed.
import { lookAt } from '@/engine/bot';
import type { PositionEval } from '@/review/types';
import type { EngineKeeper } from './engineKeeper';

interface Look {
  seen: Promise<PositionEval | null>;
  controller: AbortController;
  isDone: boolean;
}

/** So many are remembered: those of the move, of what was tried instead, and what it takes to judge. */
const KEPT = 8;

export class Looks {
  private readonly looks = new Map<string, Look>();
  private readonly keeper: EngineKeeper;

  constructor(keeper: EngineKeeper) {
    this.keeper = keeper;
  }

  /** What the engine sees there; null when it was stopped or has failed. */
  at(fen: string): Promise<PositionEval | null> {
    const known = this.looks.get(fen);
    if (known) return known.seen;
    const controller = new AbortController();
    const { signal } = controller;
    const forget = () => {
      if (this.looks.get(fen) === look) this.looks.delete(fen);
      return null;
    };
    const look: Look = {
      controller,
      isDone: false,
      seen: this.keeper
        .ask((engine) => lookAt(engine, fen, signal), signal)
        .then((seen) => {
          look.isDone = true;
          return seen;
        }, forget),
    };
    this.looks.set(fen, look);
    const [oldest] = this.looks.keys();
    if (this.looks.size > KEPT) this.end(oldest);
    return look.seen;
  }

  /** Stops what is still being looked at, there or anywhere: the engine is needed for the game. */
  stop(fen?: string): void {
    for (const [at, look] of [...this.looks]) {
      if (!look.isDone && (fen === undefined || at === fen)) this.end(at);
    }
  }

  private end(fen: string): void {
    this.looks.get(fen)?.controller.abort();
    this.looks.delete(fen);
  }
}
