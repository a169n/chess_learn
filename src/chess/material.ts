import { fenFields, readPlacement } from './rules';
import type { PieceSymbol } from './types';

/** The usual counting values: a pawn is 1. The king is not counted. */
export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/**
 * White's material minus Black's, in pawns: 0 at the start, 9 when only the black queen is
 * gone. Reads the FEN's first field, so it works on any board; 0 for text that is not one.
 */
export function materialBalance(fen: string): number {
  let white = 0;
  let black = 0;
  for (const piece of readPlacement(fenFields(fen)[0]) ?? []) {
    if (piece?.color === 'w') white += PIECE_VALUE[piece.type];
    else if (piece) black += PIECE_VALUE[piece.type];
  }
  return white - black;
}
