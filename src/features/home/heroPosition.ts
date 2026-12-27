// The position on the home page and on the picture that link previews show. It is from the
// most famous game of the 19th century: Paul Morphy against the Duke of Brunswick and Count
// Isouard, at the opera in Paris, 1858. White gives up the queen and mates on the next move.
//
// scripts/build-og-image.mjs reads this file too, with Node alone. So it imports only types.
import type { Square } from '@/chess';
import type { PieceCode } from '@/board';

export const HERO_FEN = '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16';

/** Black has just taken on d7. */
export const HERO_LAST_MOVE: HeroMove = { from: 'f6', to: 'd7' };

interface HeroMove {
  from: Square;
  to: Square;
}

/** The queen gives herself up, the knight has to take, the rook mates. */
export const HERO_ANSWER: [queen: HeroMove, knight: HeroMove, rook: HeroMove] = [
  { from: 'b3', to: 'b8' },
  { from: 'd7', to: 'b8' },
  { from: 'd1', to: 'd8' },
];

export interface PlacedPiece {
  piece: PieceCode;
  square: Square;
  /** Counted from the left, from 0: White is at the bottom. */
  column: number;
  /** Counted from the top, from 0. */
  row: number;
}

/** Every piece of a position with its place on the board, row by row from the top. */
export function piecesOf(fen: string): PlacedPiece[] {
  const pieces: PlacedPiece[] = [];
  const [placement = ''] = fen.split(' ');
  placement.split('/').forEach((rank, row) => {
    let column = 0;
    for (const sign of rank) {
      if (/\d/.test(sign)) {
        column += Number(sign);
        continue;
      }
      const letter = sign.toUpperCase();
      const piece = `${sign === letter ? 'w' : 'b'}${letter}` as PieceCode;
      pieces.push({ piece, square: `${'abcdefgh'[column]}${8 - row}` as Square, column, row });
      column += 1;
    }
  });
  return pieces;
}
