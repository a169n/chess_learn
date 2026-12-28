// The puzzle files in public/data/puzzles/, which scripts/build-puzzles.mjs writes.
//
//     const index = await loadPuzzleIndex();             // how many puzzles there are, and where
//     const puzzles = await loadPuzzles('fork', 1200);   // one file: a source and a band
//
// A screen seldom calls `loadPuzzles` itself: `nextPuzzle` in picker.ts does. Every file is
// fetched once for the life of the page. What cannot be fetched or read rejects with
// Error('puzzles-unavailable'), and the next call tries again: show a message with a button
// that does.
import { type PuzzleTheme, isPuzzleTheme } from '@/chess';
import { withBase } from '@/lib/paths';
import type { MistakePuzzle } from '@/storage';

export interface Puzzle {
  /** The id at Lichess: `https://lichess.org/training/<id>` is its page there. */
  id: string;
  /** The position before the opponent's move that sets the puzzle up. */
  fen: string;
  /** UCI moves: that move of the opponent's, then the learner's and the opponent's in turn. */
  moves: string[];
  rating: number;
  /** The themes that the site has a name for. May be empty. */
  themes: PuzzleTheme[];
  /**
   * A mistake of the learner's own (see ./mistakes): what else is right or nearly right, what goes on
   * behind the solution, and what was played in the game. It has no rating, and no page at Lichess.
   */
  own?: MistakePuzzle;
}

/** The files puzzles are drawn from: all themes mixed, or one theme. */
export type FileSource = 'mixed' | PuzzleTheme;

/** Where puzzles come from: a file, the learner's own games, or the list of the days (./day). */
export type PuzzleSource = FileSource | 'mistakes' | 'day';

export const isPuzzleSource = (value: unknown): value is PuzzleSource =>
  value === 'mixed' ||
  value === 'mistakes' ||
  value === 'day' ||
  (typeof value === 'string' && isPuzzleTheme(value));

export interface PuzzleIndex {
  /** The lower end of every band of 100 rating points: 400, 500 … 2300. */
  bands: number[];
  /** For every source the number of puzzles in each band, in the order of `bands`. */
  counts: Record<FileSource, number[]>;
  /** The number of different puzzles in all files. */
  total: number;
}

/** A puzzle as a file holds it; moves and themes have a space between them. */
export type PuzzleRow = [id: string, fen: string, moves: string, rating: number, themes: string];

export function toPuzzle([id, fen, moves, rating, themes]: PuzzleRow): Puzzle {
  return {
    id,
    fen,
    moves: moves.split(' '),
    rating,
    themes: themes.split(' ').filter(isPuzzleTheme),
  };
}

export function isPuzzleRow(value: unknown): value is PuzzleRow {
  if (!Array.isArray(value)) return false;
  const [id, fen, moves, rating, themes] = value as unknown[];
  return (
    [id, fen, moves, themes].every((text) => typeof text === 'string') && typeof rating === 'number'
  );
}

function readRows(data: unknown): Puzzle[] {
  if (!Array.isArray(data) || !data.every(isPuzzleRow)) throw new Error('not a puzzle file');
  return data.map(toPuzzle);
}

function readIndex(data: unknown): PuzzleIndex {
  const { bands, counts, total } = (data ?? {}) as Partial<PuzzleIndex>;
  if (!Array.isArray(bands) || !Array.isArray(counts?.mixed) || typeof total !== 'number') {
    throw new Error('not the puzzle index');
  }
  return data as PuzzleIndex;
}

const loading = new Map<string, Promise<unknown>>();

/** Fetches a file below data/ once for the life of the page; `read` throws on what it cannot be. */
export function load<T>(path: string, read: (data: unknown) => T): Promise<T> {
  // A path is always read by the same function, so what is stored under it is a T.
  const started = loading.get(path) as Promise<T> | undefined;
  if (started) return started;
  // Starting inside a promise turns anything `fetch` throws at once into a rejection too.
  const promise = Promise.resolve()
    .then(() => fetch(withBase(`data/${path}`)))
    .then((response) => (response.ok ? response.json() : null))
    .then(read)
    .catch(() => {
      loading.delete(path);
      throw new Error('puzzles-unavailable');
    });
  loading.set(path, promise);
  return promise;
}

export function loadPuzzleIndex(): Promise<PuzzleIndex> {
  return load('puzzles/index.json', readIndex);
}

/** The puzzles of one file, best first. There is no file where the index counts 0 puzzles. */
export function loadPuzzles(source: FileSource, band: number): Promise<Puzzle[]> {
  return load(`puzzles/${source}/${band}.json`, readRows);
}
