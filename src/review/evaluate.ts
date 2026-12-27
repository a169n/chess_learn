// Asks the engines about every position of a game.
import type { OpeningBook, ParsedGame } from '@/chess';
import type { EnginePool } from '@/engine';
import { classifyGame } from './classify';
import { outcomeAt } from './positions';
import type { GameReview, PositionEval } from './types';

export interface EvaluateOptions {
  depth: number;
  /**
   * Called with `(0, total)` at once, before the engines have loaded, and then for each
   * position that is done. `total` counts only the positions the engine is asked about.
   */
  onProgress?: (done: number, total: number) => void;
  /** Aborting it stops the engines; the promise then rejects with an `AbortError`. */
  signal?: AbortSignal;
}

/** How many lines the engine gives for each position. The second tells whether the first stands out. */
const LINES = 2;

/**
 * Evaluates the position a game starts from and the one after each move, each of them once.
 * Where the game is over the engine is not asked.
 */
export async function evaluateGame(
  game: ParsedGame,
  pool: Pick<EnginePool, 'analyseMany'>,
  { depth, onProgress, signal }: EvaluateOptions,
): Promise<PositionEval[]> {
  const fens = [game.startFen, ...game.moves.map((move) => move.fen)];
  const inPlay = fens.filter((fen) => outcomeAt(fen) === null);
  if (!signal?.aborted) onProgress?.(0, inPlay.length);
  const results = await pool.analyseMany(inPlay, { depth, multipv: LINES }, onProgress, signal);
  const found = results.values();
  return fens.map((fen) => {
    if (outcomeAt(fen) !== null) return { fen, depth: 0, lines: [] };
    const { depth: reached, lines } = found.next().value!;
    return { fen, depth: reached, lines: lines.map(({ score, pv }) => ({ score, pv })) };
  });
}

/** Evaluates a game and reviews it: `evaluateGame` and `classifyGame` in one. */
export async function reviewGame(
  game: ParsedGame,
  pool: Pick<EnginePool, 'analyseMany'>,
  { book = null, ...options }: EvaluateOptions & { book?: OpeningBook | null },
): Promise<GameReview> {
  const evals = await evaluateGame(game, pool, options);
  return { ...classifyGame(game, evals, book), depth: options.depth };
}
