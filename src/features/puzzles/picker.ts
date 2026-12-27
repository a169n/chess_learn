// Which puzzle comes next: one near the learner's rating that has not been attempted.
//
//     const [index, used] = await Promise.all([loadPuzzleIndex(), db.puzzles.attemptedIds()]);
//     const puzzle = await nextPuzzle({ index, source: 'mixed', rating: profile.rating, used });
//     if (!puzzle) …   // every puzzle of this source has been attempted
//
// `source` is 'mixed' or a theme. `used` belongs to the caller: read it once from the
// database, and add the id of a puzzle as soon as it has a result. A puzzle that is on the
// board without a result yet is not in it, so add that one too when it is to be skipped.
//
// A pick may have to fetch a file. When the learner changes the theme meanwhile, the answer
// belongs to the old theme: ignore it. It rejects with Error('puzzles-unavailable').
import { type Puzzle, type PuzzleIndex, type PuzzleSource, loadPuzzles } from './puzzleData';

const BAND_WIDTH = 100;

/** The bands with the one of the rating first and then ever further away from it. */
export function bandsByNearness(rating: number, bands: readonly number[]): number[] {
  // How far the rating is from the nearest rating of a band: 0 inside it.
  const distance = (band: number) => Math.max(band - rating, rating - (band + BAND_WIDTH - 1), 0);
  return [...bands].sort((a, b) => distance(a) - distance(b) || a - b);
}

/** Any of the puzzles that are not used, each with the same chance; null when all are. */
export function choosePuzzle(
  puzzles: readonly Puzzle[],
  used: ReadonlySet<string>,
  rng: () => number,
): Puzzle | null {
  const open = puzzles.filter((puzzle) => !used.has(puzzle.id));
  return open[Math.floor(rng() * open.length)] ?? null;
}

export interface PickOptions {
  index: PuzzleIndex;
  source: PuzzleSource;
  /** The learner's rating. */
  rating: number;
  /** The ids of the puzzles that must not be served. */
  used: ReadonlySet<string>;
  /** For tests. */
  load?: (source: PuzzleSource, band: number) => Promise<Puzzle[]>;
  /** For tests: a number from 0 up to, not including, 1. */
  rng?: () => number;
}

/**
 * A puzzle from the band nearest to the rating that has one left, or null when the source
 * is used up. Only the files it needs are loaded, one after the other.
 */
export async function nextPuzzle({
  index,
  source,
  rating,
  used,
  load = loadPuzzles,
  rng = Math.random,
}: PickOptions): Promise<Puzzle | null> {
  for (const band of bandsByNearness(rating, index.bands)) {
    if (!index.counts[source]?.[index.bands.indexOf(band)]) continue;
    const puzzle = choosePuzzle(await load(source, band), used, rng);
    if (puzzle) return puzzle;
  }
  return null;
}
