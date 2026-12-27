// The moves of a game worth stopping at.
import { LABELS } from '@/chess';
import type { Color, Label } from '@/chess';
import type { GameReview, MoveReview } from './types';

/** Good moves worth a stop of their own: the brilliant ones and the strong ones. */
const HIGHLIGHTS: Label[] = ['superb', 'strong'];

export const isHighlight = ({ label }: Pick<MoveReview, 'label'>) => HIGHLIGHTS.includes(label);
export const isError = ({ label }: Pick<MoveReview, 'label'>) => LABELS[label].isError;

/**
 * The errors of a side, or of both, and its brilliant and strong moves, in the order of the
 * game.
 */
export function keyMoments(review: GameReview, side: Color | 'both'): MoveReview[] {
  return review.moves.filter(
    (move) => (isError(move) || isHighlight(move)) && (side === 'both' || move.color === side),
  );
}

/**
 * The first key moment of a side after the position at `ply` (0 is the start of the game).
 * After the last one it begins again with the first. null when there is none at all.
 */
export function nextKeyMoment(
  review: GameReview,
  side: Color | 'both',
  ply: number,
): MoveReview | null {
  const moments = keyMoments(review, side);
  return moments.find((move) => move.ply > ply) ?? moments[0] ?? null;
}
