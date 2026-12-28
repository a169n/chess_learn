// The puzzles of the days: the files in public/data/day/, which scripts/build-day.mjs writes.
import { DAYS_A_FILE, dayFrom, placeInList } from '@/lib/days';
import type { DaySolved } from '@/storage';
import { type Puzzle, type PuzzleRow, isPuzzleRow, load, toPuzzle } from '../puzzleData';
import { type SolverState, resumePuzzle, startPuzzle } from '../solver';

/** A row of a puzzle file with the pieces of the position to solve behind it. */
export type DayRow = [...PuzzleRow, position: string];

const isDayRow = (value: unknown): value is DayRow =>
  isPuzzleRow(value) && typeof (value as unknown[])[5] === 'string';

function readDays(data: unknown): DayRow[] {
  if (!Array.isArray(data) || !data.every(isDayRow)) throw new Error('not a file of days');
  return data;
}

/** Rejects with Error('puzzles-unavailable') when the file does not load, as the others do. */
export async function loadDay(date: string): Promise<Puzzle> {
  const place = placeInList(dayFrom(date)!);
  const rows = await load(`day/${Math.floor(place / DAYS_A_FILE)}.json`, readDays);
  const row = rows[place % DAYS_A_FILE];
  if (!row) throw new Error('puzzles-unavailable');
  const [id, fen, moves, rating, themes] = row;
  return toPuzzle([id, fen, moves, rating, themes]);
}

/**
 * How the puzzle of a day stands when it is opened: one that is solved at its end, so that the page
 * says so at once, and just "Solved!", for how it came to that is known only roughly. One that was tried before and not solved begins anew; that try has had its
 * result, and the day still counts when it is solved.
 */
export function startDay(
  puzzle: Puzzle,
  solved: DaySolved | undefined,
  wasTried: boolean,
): SolverState {
  if (!solved && !wasTried) return startPuzzle(puzzle);
  return resumePuzzle(puzzle, {
    hinted: false,
    result: { solved: !!solved, hinted: false },
    end: solved ? 'solved' : null,
    isPractice: false,
  });
}
