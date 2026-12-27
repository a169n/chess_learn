// What has just happened in a puzzle, so that the screen can answer it with a movement, and where
// Tai looks meanwhile. Two states of the solver in, one word out: nothing here moves anything.
import { type Color, type MoveResult, type Square, kingSquare } from '@/chess';
import type { Feeling, Glance } from '@/ui';
import { type SolverState, movePlayed } from './solver';

export type { Glance } from '@/ui';

export type Moment =
  /** Another puzzle stands on the board, before the opponent's first move. */
  | { kind: 'new' }
  | {
      kind: 'move';
      move: MoveResult;
      /**
       * `page`: a move that played itself. `right`: the puzzle goes on. `solved`: it does not, and
       * counts. `late`: solved in the end, after a mistake or in another try.
       */
      how: 'page' | 'right' | 'solved' | 'late' | 'wrong';
    }
  | { kind: 'hint'; square: Square };

/** null when nothing has happened that anything should move for. */
export function momentOf(before: SolverState | null, after: SolverState | null): Moment | null {
  if (!after) return null;
  // One that is there again as it was left is no news.
  if (before?.puzzle !== after.puzzle) return after.phase === 'intro' ? { kind: 'new' } : null;
  const move = movePlayed(before, after);
  if (move) return { kind: 'move', move, how: howOf(after) };
  if (after.hintSquare && !before.hintSquare) return { kind: 'hint', square: after.hintSquare };
  return null;
}

function howOf({ phase, isPractice, result }: SolverState) {
  switch (phase) {
    case 'replying':
      return 'right';
    case 'wrong':
      return 'wrong';
    case 'solved':
      return isPractice || !result?.solved ? 'late' : 'solved';
    default:
      return 'page';
  }
}

/** The piece that stands on the square of a move, as the board names it: 'wR'. */
export function pieceOf({ color, piece, promotion }: MoveResult): string {
  return color + (promotion ?? piece).toUpperCase();
}

/** The square of the king that a move has mated. */
export function matedBy({ fen, color, isCheckmate }: MoveResult): Square | null {
  const other: Color = color === 'w' ? 'b' : 'w';
  return isCheckmate ? kingSquare(fen, other) : null;
}

/** So many moves of the learner's make a long puzzle. */
const LONG = 3;

/**
 * What Tai feels at a moment, on the way to the face of what is said (statusText.ts). `wrongs`
 * counts the wrong moves in this puzzle, this one included: the second is not felt as the first.
 */
export function feelingAt(
  moment: Moment | null,
  solver: SolverState | null,
  wrongs = 1,
): Feeling | null {
  if (moment?.kind === 'hint') return 'ponder';
  if (moment?.kind !== 'move') return null;
  switch (moment.how) {
    case 'page':
      return null;
    case 'right':
      return 'nod';
    case 'wrong':
      return (['wince', 'not-quite', 'regret'] as const)[(wrongs - 1) % 3];
    case 'late':
      return 'nod';
    case 'solved':
      if (solver && solver.solution.length / 2 >= LONG) return 'pride';
      // Many short ones in a row are not all felt the same: at some Tai whistles.
      return (solver?.puzzle.id.at(-1)?.charCodeAt(0) ?? 0) % 3 === 0 ? 'respect' : 'joy';
  }
}

/**
 * Where Tai looks, one after the other: along the move that is played, at what is said, and then
 * at the board, where the learner has to find something.
 */
export function glancesFor(moment: Moment | null, solver: SolverState | null): Glance[] {
  const words = (after: number): Glance => ({ at: 'words', after });
  const isAsked = solver?.phase === 'solving' || solver?.phase === 'intro';
  const board = (after: number): Glance[] => (isAsked ? [{ at: 'board', after }] : []);
  if (moment?.kind === 'move') {
    const { from, to } = moment.move;
    if (moment.how === 'wrong') return [{ at: { square: to }, after: 0 }, words(420)];
    if (moment.how !== 'page') return [words(0)];
    return [
      { at: { square: from }, after: 0 },
      { at: { square: to }, after: 130 },
      words(800),
      ...board(2000),
    ];
  }
  if (moment?.kind === 'hint') {
    return [{ at: { square: moment.square }, after: 0 }, words(700), ...board(1800)];
  }
  return [words(0), ...board(1100)];
}
