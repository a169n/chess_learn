// What the site itself teaches or calls good, in all of its openings together: a move that one page
// praises is not called a mistake on another. For the check and for tests, never for the browser.
import { applyMove, epdOf } from '@/chess';
import { entryOf, openingBegunBy, sideOfGroup } from './catalogue';
import type { Opening } from './schema';
import { playableLines } from './validate';

/** Whether a move of the learner's, in SAN, is a good one by what the openings say of it. */
export type Taught = (before: string, san: string) => boolean;

/** What the openings of one side say. */
export function taughtFor(side: 'white' | 'black', openings: Opening[]): Taught {
  const known = new Set<string>();
  for (const opening of openings) {
    const entry = entryOf(opening.id);
    if (!entry || sideOfGroup(entry.group) !== side) continue;
    for (const { before, byLearner, move } of playableLines(opening).flatMap(
      ({ plies }) => plies,
    )) {
      if (!byLearner) continue;
      for (const { san } of [move, ...(move.also ?? [])]) known.add(`${epdOf(before)} ${san}`);
    }
  }
  return (before, san) => {
    if (known.has(`${epdOf(before)} ${san}`)) return true;
    const fen = applyMove(before, san)?.fen;
    return fen !== undefined && openingBegunBy(fen, side) !== null;
  };
}
