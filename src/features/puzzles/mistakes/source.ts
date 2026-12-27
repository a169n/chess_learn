// The learner's own mistakes as a source of puzzles: what comes next, and how it went. The rows are
// in src/storage/mistakes.ts, the order of the day in src/mistakes/plan.ts. No chess file is read,
// and the rating is left alone: nobody has rated these puzzles.
import { A_DAY, todayOf } from '@/mistakes/plan';
import { type Mistake, mistakeBook, noteTry, putAway } from '@/storage';
import type { Puzzle } from '../puzzleData';
import type { PuzzleResult } from '../rating';
import { type SolverState, startPuzzle } from '../solver';

export const puzzleOfRow = (row: Mistake): Puzzle => ({
  ...{ id: row.id, fen: row.fen, moves: row.moves, rating: 0, themes: [], own: row },
});

/** null when it is not there any more. */
export const mistakeRow = (id: string): Mistake | null =>
  mistakeBook().rows.find((row) => row.id === id) ?? null;

export function mistakeWithId(id: string): Puzzle | null {
  const row = mistakeRow(id);
  return row && puzzleOfRow(row);
}

/** The next puzzle, ready to be solved. null: nothing waits, or the day is done. */
export function nextMistake(game: string | null, limit: number, now: number): SolverState | null {
  for (const row of todayOf(mistakeBook().rows, now, { game, limit }).next) {
    try {
      return startPuzzle(puzzleOfRow(row));
    } catch {
      // It came with a backup, say, and cannot be played: it is not asked again.
      putAway(row.id, true);
    }
  }
  return null;
}

/** How many the day has once the learner wants more. */
export const limitForMore = (now: number): number => todayOf(mistakeBook().rows, now).done + A_DAY;

export const noteResult = (id: string, { solved, hinted }: PuzzleResult, now: number) =>
  noteTry(id, solved && !hinted, now);
