// Whose moves a review is about.
import type { Color } from '@/chess';
import { learnerOf } from '@/storage';
import type { StoredGame } from '@/storage';

export type ReviewSide = Color | 'both';

/** Whose moves the review of a game is about: as it was last chosen, or the learner's own. */
export function sideOfReview(game: StoredGame): ReviewSide {
  const chosen = game.meta?.reviewSide;
  if (chosen === 'w' || chosen === 'b' || chosen === 'both') return chosen;
  return learnerOf(game) ?? 'both';
}
