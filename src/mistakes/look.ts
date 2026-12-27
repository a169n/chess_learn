// Looks through one reviewed game for the learner's mistakes and keeps the puzzles they give.
import type { Color, ParsedGame } from '@/chess';
import type { EnginePool } from '@/engine';
import type { GameReview } from '@/review';
import { isWaiting, learnerOf, lookedKey, mistakeBook, noteGame, type StoredGame } from '@/storage';
import { mistakesIn } from './find';
import type { Ask } from './question';

export type Pool = Pick<EnginePool, 'analyseMany'>;

export const askPool =
  (pool: Pool, signal: AbortSignal): Ask =>
  async (fen, limits) =>
    (await pool.analyseMany([fen], limits, undefined, signal))[0].lines;

/** The learner's side: as the game says it, or as it was chosen in its review. */
export function sideIn(game: StoredGame): Color | null {
  const chosen = game.meta?.reviewSide;
  return learnerOf(game) ?? (chosen === 'w' || chosen === 'b' ? chosen : null);
}

export const wasLookedAt = (game: string, side: Color): boolean =>
  mistakeBook().looked.includes(lookedKey(game, side));

/** Returns how many of its puzzles wait now. Rejects with an `AbortError`, or when the engine fails. */
export async function lookAt(
  { id, side, at }: { id: string; side: Color; at: number },
  parsed: ParsedGame,
  review: Pick<GameReview, 'moves' | 'evals'>,
  pool: Pool,
  signal: AbortSignal,
): Promise<number> {
  const found = await mistakesIn(parsed, review, side, askPool(pool, signal));
  signal.throwIfAborted();
  noteGame({ id, side, at }, found);
  const ids = new Set(found.map((puzzle) => puzzle.id));
  return mistakeBook().rows.filter((row) => ids.has(row.id) && isWaiting(row, Date.now())).length;
}
