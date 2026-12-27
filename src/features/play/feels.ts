// What Tai feels when a game against the computer is over. While it goes on Tai is not there.
import type { Feeling, Mood } from '@/ui';
import type { Side } from './choices';
import type { Outcome } from './game';

/** So many pawns more than the computer is a game that was won. */
const AHEAD = 3;

/** `more`: how much more the learner has on the board in the end, in pawns. */
export function feltAtResult(
  { reason, winner }: Outcome,
  learner: Side,
  more: number,
): { feeling: Feeling; mood: Mood } {
  if (winner === learner) return { feeling: 'joy', mood: 'pleased' };
  // No smile at anything but a win: beside "You lost" it would be a smirk, and so it would at a
  // stalemate that has let a won game go.
  if (winner === null) {
    return more >= AHEAD
      ? { feeling: 'regret', mood: 'wistful' }
      : { feeling: 'shrug', mood: 'calm' };
  }
  // Whoever has resigned is not consoled as if something had happened to them: Tai thinks with
  // them about where it went wrong, which the review is there for.
  if (reason === 'resignation') return { feeling: 'ponder', mood: 'calm' };
  return { feeling: 'comfort', mood: 'sorry' };
}
