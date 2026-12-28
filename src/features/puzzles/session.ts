// The puzzle that is on the board, kept in the tab: after a reload, in the other language, or
// on the way back from the analysis board it is there again, with the hint and the result it
// had. A reload is thus no way round a hint or a hard puzzle. Without storage a reload gives
// another puzzle.
import { mistakeWithId } from './mistakes/source';
import {
  type Puzzle,
  type PuzzleSource,
  isPuzzleRow,
  isPuzzleSource,
  toPuzzle,
} from './puzzleData';
import type { PuzzleResult } from './rating';

export interface Kept {
  source: PuzzleSource;
  /** The mistakes of one game alone: its id. */
  game?: string;
  /** Of the puzzle of the day: its date, and whether it was opened before that day was over. */
  date?: string;
  isOnTime?: boolean;
  puzzle: Puzzle;
  /** A hint was asked for. */
  hinted: boolean;
  result: PuzzleResult | null;
  /** How the puzzle has ended; null while it is being solved. */
  end: 'solved' | 'shown' | null;
  /** It had its result already when this try began. */
  isPractice: boolean;
  /** By how much it has moved the rating; null before that. */
  change: number | null;
}

const KEY = 'cl.puzzle.v1';

export function keepPuzzle({ puzzle, ...rest }: Kept): void {
  const { id, fen, moves, rating, themes } = puzzle;
  // Of a mistake of the learner's own the id is enough: it is kept elsewhere.
  const row = puzzle.own ? id : [id, fen, moves.join(' '), rating, themes.join(' ')];
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...rest, row }));
  } catch {
    // Storage is missing, blocked or full.
  }
}

export function forgetPuzzle(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Then nothing was kept.
  }
}

function readResult(value: unknown): PuzzleResult | null | undefined {
  if (value === null) return null;
  const { solved, hinted } = (value ?? {}) as Partial<PuzzleResult>;
  return typeof solved === 'boolean' && typeof hinted === 'boolean'
    ? { solved, hinted }
    : undefined;
}

/** What `keepPuzzle` has kept, or null when there is nothing that can be used. */
export function keptPuzzle(): Kept | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Record<string, unknown>;
    const { source, row, hinted, end, isPractice, change } = kept;
    const result = readResult(kept.result);
    const game = typeof kept.game === 'string' && { game: kept.game };
    const day = typeof kept.date === 'string' && {
      date: kept.date,
      isOnTime: kept.isOnTime === true,
    };
    if (!isPuzzleSource(source)) return null;
    const puzzle =
      source === 'mistakes' ? mistakeWithId(String(row)) : isPuzzleRow(row) ? toPuzzle(row) : null;
    if (!puzzle || typeof hinted !== 'boolean' || result === undefined) return null;
    if (end !== null && end !== 'solved' && end !== 'shown') return null;
    if (typeof isPractice !== 'boolean') return null;
    if (change !== null && typeof change !== 'number') return null;
    return { source, ...game, ...day, puzzle, hinted, result, end, isPractice, change };
  } catch {
    // There is no storage, nothing in it, or something that is not JSON.
    return null;
  }
}
