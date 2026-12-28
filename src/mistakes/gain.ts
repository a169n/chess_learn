// What is won in a line of moves. It stands by itself: the page of the puzzles needs no more of the
// rule than this (why.ts), and the rule has the whole review behind it.
import { PIECE_VALUE, type Color, type MoveResult, type PieceSymbol } from '@/chess';
import { givenUp } from '@/review/lines';

/** Two pawns: less is not worth a puzzle. */
export const WORTH = 2;

export interface Gain {
  /** The place in the line of the move that wins it; -1: nothing is won. */
  at: number;
  /** What is kept to the end of the line, and what is won at once, in pawns. */
  kept: number;
  now: number;
}

/**
 * What a side wins in a line and keeps. Material is counted only where no capture follows: in the
 * middle of an exchange it says nothing.
 */
export function gainOf(line: MoveResult[], side: Color): Gain {
  const won = line.map((_, i) => -givenUp(line.slice(0, i + 1), side));
  const isCalm = line.map((move, i) =>
    i + 1 < line.length ? !line[i + 1].isCapture : move.isCheckmate,
  );
  const first = line[0]?.color === side ? 0 : 1;
  for (const at of [first, first + 2, first + 4]) {
    const rest = won.filter((_, i) => i >= at && isCalm[i]);
    if (rest.length === 0) break;
    if (at + 1 >= line.length && !line[at]?.isCheckmate) break;
    const now = won[at + 1] ?? won[at];
    const kept = Math.min(now, ...rest);
    if (kept >= WORTH) return { at, kept, now };
  }
  return { at: -1, kept: 0, now: 0 };
}

/**
 * The dearest piece a side takes in a line and does not give one of its kind for. undefined: each was
 * exchanged. null: it takes only pawns.
 */
export function spoilsOf(line: MoveResult[], side: Color): PieceSymbol | undefined | null {
  const taken: PieceSymbol[] = line
    .flatMap(({ color, captured }) => (color === side && captured ? [captured] : []))
    .filter((piece) => piece !== 'p')
    .sort((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a]);
  if (taken.length === 0) return null;
  for (const { color, captured } of line) {
    const traded = color === side || !captured ? -1 : taken.indexOf(captured);
    if (traded >= 0) taken.splice(traded, 1);
  }
  return taken.at(0);
}
