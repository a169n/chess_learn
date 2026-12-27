// The learner's rank: the ages of a horse, by the level of the puzzles (./level.ts). Like the
// level it is reckoned from the number of solved puzzles and stored nowhere. Their names are in
// the dictionaries (`t.brand.ranks`), their pictures in public/ranks/.
import { levelOf, solvedAt } from './level';
import { withBase } from './paths';

export const RANKS = ['qulyn', 'tai', 'qunan', 'donen', 'besti', 'tulpar'] as const;
export type Rank = (typeof RANKS)[number];

/**
 * The level each rank begins with. Tai comes on the first evening, with the fifth puzzle; after
 * that a rank takes longer each time: 5, 50, 225, 525 and 1500 solved puzzles.
 */
const FIRST_LEVEL: Record<Rank, number> = {
  qulyn: 1,
  tai: 2,
  qunan: 5,
  donen: 10,
  besti: 15,
  tulpar: 25,
};

/** How many puzzles are solved in all when a rank is reached. */
export function rankStart(rank: Rank): number {
  return solvedAt(FIRST_LEVEL[rank]);
}

export interface RankState {
  rank: Rank;
  /** The rank after this one; null for the last. */
  next: Rank | null;
  /** Puzzles still to be solved until then; 0 for the last. */
  left: number;
  /** The way from this rank to the next one, from 0 to 1. */
  way: number;
}

export function rankOf(solved: number): RankState {
  const { level } = levelOf(solved);
  const rank = RANKS.findLast((each) => FIRST_LEVEL[each] <= level) ?? 'qulyn';
  const next = RANKS[RANKS.indexOf(rank) + 1] ?? null;
  if (!next) return { rank, next, left: 0, way: 1 };
  const [start, end] = [rankStart(rank), rankStart(next)];
  const left = end - Math.max(0, Math.floor(solved) || 0);
  return { rank, next, left, way: 1 - left / (end - start) };
}

/** The rank that begins with this level; null for a level in the middle of one. */
export function rankAtLevel(level: number): Rank | null {
  return RANKS.find((rank) => FIRST_LEVEL[rank] === level) ?? null;
}

export function rankImage(rank: Rank): string {
  return withBase(`ranks/${rank}.svg`);
}
