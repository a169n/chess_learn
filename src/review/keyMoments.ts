// The moves of a game worth stopping at.
import { LABELS } from '@/chess';
import type { Color } from '@/chess';
import type { GameReview, MoveReview } from './types';

/** The errors of a side, or of both, in the order of the game. */
export function keyMoments(review: GameReview, side: Color | 'both'): MoveReview[] {
  return review.moves.filter(
    (move) => LABELS[move.label].isError && (side === 'both' || move.color === side),
  );
}

/**
 * The first error of a side after the position at `ply` (0 is the start of the game). After
 * the last one it begins again with the first. null when there is none at all.
 */
export function nextKeyMoment(
  review: GameReview,
  side: Color | 'both',
  ply: number,
): MoveReview | null {
  const moments = keyMoments(review, side);
  return moments.find((move) => move.ply > ply) ?? moments[0] ?? null;
}
