// What Tai feels in a game against the computer: when it is over, and, for whoever wants to be
// asked "Are you sure?", at the question. Otherwise Tai is not there while it goes on.
import { along, type Feeling, type Glance, type Mood } from '@/ui';
import type { Side } from './choices';
import type { Outcome } from './game';
import type { Said, Question } from './useSure';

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

export interface Feels {
  feeling: Feeling | null;
  mood: Mood;
  /** Where the eyes go; `ms` is how long the reaction takes. */
  glances: (ms: number) => Glance[];
}

const squaresOf = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) });

/**
 * At a question. Tai doubts and looks from the learner's move to the words: nothing gives away
 * where the danger is. That comes with the reason, and then Tai looks along the arrows as well.
 * `count`: how many questions there were before, so that two in a row leave two different faces.
 */
export function feltAsking(
  { danger, isWhy }: Pick<Question, 'danger' | 'isWhy'>,
  move: { from: string; to: string },
  count: number,
): Feels {
  const mood = danger.kind === 'mate' ? 'worried' : count % 2 === 0 ? 'doubtful' : 'puzzled';
  const reads = (after: number): Glance => ({ at: 'words', after });
  const [first] = danger.moves;
  if (isWhy && first) {
    return {
      feeling: 'ponder',
      mood,
      glances: () => [...along(squaresOf(first), 0, 260), reads(700)],
    };
  }
  return { feeling: 'doubt', mood, glances: (ms) => [...along(move, 0), reads(Math.max(500, ms))] };
}

/** At what Tai says besides. */
export function feltSaying({ what }: Said): Feels {
  const glances = (): Glance[] => [
    { at: 'words', after: 0 },
    { at: 'board', after: 900 },
  ];
  switch (what) {
    case 'advice':
      return { feeling: 'nod', mood: 'watching', glances };
    case 'good':
      return { feeling: 'nod', mood: 'pleased', glances };
    case 'least':
    case 'last':
      return { feeling: 'nod', mood: 'calm', glances };
  }
}
