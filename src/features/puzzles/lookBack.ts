// Looking at the earlier positions of a puzzle: the one before the opponent's first move and
// the one after every move so far, a wrong move that stands on the board included. It is for
// looking only and changes nothing in the puzzle.
import type { MoveResult } from '@/chess';
import type { SolverState } from './solver';

export interface Shown {
  fen: string;
  /** The move that led to the position. */
  lastMove: MoveResult | null;
}

/** Every position so far, in order. The last one is the present. */
export function positionsOf({ puzzle, moves, wrongMove }: SolverState): Shown[] {
  const played = wrongMove ? [...moves, wrongMove] : moves;
  return [
    { fen: puzzle.fen, lastMove: null },
    ...played.map((move) => ({ fen: move.fen, lastMove: move })),
  ];
}

/** What a key asks for: -1 for one position back, 1 for one forward, null when it is not ours. */
export function stepOfKey(event: KeyboardEvent): -1 | 1 | null {
  // Another part of the page has used the key, a piece that is carried with the arrow keys
  // say, or it belongs to the browser, or it selects text.
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return null;
  if (event.shiftKey) return null;
  const { target } = event;
  const typing = 'input, textarea, select, [contenteditable], [role="dialog"]';
  if (target instanceof Element && target.closest(typing)) return null;
  if (event.key === 'ArrowLeft') return -1;
  return event.key === 'ArrowRight' ? 1 : null;
}
