// What Tai feels at an answer in a lesson. A step can be answered several times, and the next one
// is a minute away: the same answer is not felt the same way twice in a row.
import type { Feeling, Mood } from '@/ui';
import type { Feedback } from './player';

export interface Felt {
  feeling: Feeling;
  mood: Mood;
}

const felt = (feeling: Feeling, mood: Mood): Felt => ({ feeling, mood });

const RIGHT = [felt('nod', 'pleased'), felt('pride', 'proud'), felt('joy', 'pleased')];
const WRONG = [felt('doubt', 'doubtful'), felt('wince', 'sorry'), felt('not-quite', 'doubtful')];

/** `index`: which step it is. `said`: how often something has been said in it. */
export function feltAtAnswer(tone: Feedback['tone'], index: number, said: number): Felt {
  if (tone === 'hint') return felt('ponder', 'thinking');
  return (tone === 'right' ? RIGHT : WRONG)[(index + said) % 3];
}

/** The lesson is over. */
export function feltAtEnd(stars: number): Felt {
  // Every step was skipped: Tai is there, and makes nothing of it.
  if (stars === 0) return felt('nod', 'thinking');
  return stars === 3 ? felt('pride', 'proud') : felt('joy', 'pleased');
}
