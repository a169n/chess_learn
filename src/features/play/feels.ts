// What Tai feels when a game against the computer is over. While it goes on Tai is not there.
import type { Feeling, Mood } from '@/ui';
import type { Side } from './choices';
import type { Outcome } from './game';

export function feltAtResult(
  { reason, winner }: Outcome,
  learner: Side,
): { feeling: Feeling; mood: Mood } {
  if (winner === learner) return { feeling: 'joy', mood: 'pleased' };
  if (winner === null) return { feeling: 'shrug', mood: 'thinking' };
  // Whoever has resigned is not consoled as if something had happened to them: Tai thinks with
  // them about where it went wrong, which the review is there for.
  if (reason === 'resignation') return { feeling: 'ponder', mood: 'thinking' };
  return { feeling: 'comfort', mood: 'sorry' };
}
