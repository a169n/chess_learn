// Looks through one reviewed game for the learner's mistakes and keeps the puzzles they give.
import type { Color, ParsedGame } from '@/chess';
import type { EnginePool } from '@/engine';
import type { GameReview } from '@/review';
import { isWaiting, lookedKey, mistakeBook, noteGame } from '@/storage';
import { mistakesIn } from './find';
import type { Ask } from './question';

export type Pool = Pick<EnginePool, 'analyseMany'>;

export const askPool =
  (pool: Pool, signal: AbortSignal): Ask =>
  async (fen, limits) =>
    (await pool.analyseMany([fen], limits, undefined, signal))[0].lines;

export const wasLookedAt = (game: string, side: Color): boolean =>
  mistakeBook().looked.includes(lookedKey(game, side));

/** Returns which of its puzzles wait now. Rejects with an `AbortError`, or when the engine fails. */
export async function lookAt(
  { id, side, at }: { id: string; side: Color; at: number },
  parsed: ParsedGame,
  review: Pick<GameReview, 'moves' | 'evals'>,
  pool: Pool,
  signal: AbortSignal,
): Promise<string[]> {
  const found = await mistakesIn(parsed, review, side, askPool(pool, signal));
  signal.throwIfAborted();
  noteGame({ id, side, at }, found);
  const ids = new Set(found.map((puzzle) => puzzle.id));
  return mistakeBook().rows.flatMap((row) =>
    ids.has(row.id) && isWaiting(row, Date.now()) ? [row.id] : [],
  );
}
