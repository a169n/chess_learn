// What Tai feels at an answer in a lesson. The same kind of answer is not felt the same way twice
// in a row, whether it comes in the same step or in a later one, and leaves another face.
import type { Feeling, Mood } from '@/ui';
import type { Feedback } from './player';

export interface Felt {
  feeling: Feeling;
  mood: Mood;
}

const felt = (feeling: Feeling, mood: Mood): Felt => ({ feeling, mood });

const RIGHT = [felt('nod', 'eager'), felt('pride', 'proud'), felt('joy', 'pleased')];
const WRONG = [felt('doubt', 'doubtful'), felt('wince', 'sorry'), felt('not-quite', 'puzzled')];

/** `counts`: how many answers of each kind there were in the lesson, this one included. */
export function feltAtAnswer(
  tone: Feedback['tone'],
  counts: { right: number; wrong: number },
): Felt {
  if (tone === 'hint') return felt('ponder', 'thinking');
  return (tone === 'right' ? RIGHT : WRONG)[counts[tone] % 3];
}

/** The lesson is over. */
export function feltAtEnd(stars: number): Felt {
  // Every step was skipped: Tai is there, and makes nothing of it.
  if (stars === 0) return felt('nod', 'thinking');
  return stars === 3 ? felt('pride', 'proud') : felt('joy', 'pleased');
}
