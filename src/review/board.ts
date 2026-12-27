// What stands on a board and what is attacked there, for the reasons of the review. All of
// it follows from the rules of chess; the engine is not asked here.
import { applyMove, attackers, freeDests, kingSquare, legalDests, pieceAt, turnOf } from '@/chess';
import type { Color, PieceSymbol, Square } from '@/chess';
import { exchangeGain } from './lines';

export interface Standing {
  square: Square;
  type: PieceSymbol;
  color: Color;
}

export const other = (color: Color): Color => (color === 'w' ? 'b' : 'w');

const fileOf = (square: Square) => square.charCodeAt(0) - 97;
const rankOf = (square: Square) => Number(square[1]);

/** The rank as the side sees it: 1 is where its pieces start, 8 where its pawns promote. */
export const rankFor = (square: Square, color: Color) =>
  color === 'w' ? rankOf(square) : 9 - rankOf(square);

/** How many moves a king needs from one square to another on an empty board. */
export const distance = (a: Square, b: Square) =>
  Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)));

/** Every piece on the board of a position. */
export function piecesOf(fen: string): Standing[] {
  const pieces: Standing[] = [];
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, index) => {
      let file = 0;
      for (const char of row) {
        if (char >= '1' && char <= '8') {
          file += Number(char);
        } else {
          pieces.push({
            square: `${String.fromCharCode(97 + file)}${8 - index}`,
            type: char.toLowerCase() as PieceSymbol,
            color: char === char.toLowerCase() ? 'b' : 'w',
          });
          file += 1;
        }
      }
    });
  return pieces;
}

/**
 * The same board with `color` to move, as if the other side had passed. It is no legal
 * position where the other king is in check: then nothing can be captured in it.
 */
export function asIfToMove(fen: string, color: Color): string {
  const fields = fen.split(' ');
  if (fields[1] === color) return fen;
  fields[1] = color;
  fields[3] = '-';
  return fields.join(' ');
}

/** What the other side wins, in pawns, by capturing the piece on a square, if it is to move. */
export function threatTo(fen: string, square: Square): number {
  const piece = pieceAt(fen, square);
  if (!piece || piece.type === 'k') return 0;
  return exchangeGain(asIfToMove(fen, other(piece.color)), square);
}

/**
 * Whether the side to move has a plain way to keep its piece on a square: a move after which
 * nothing of it can be taken with gain, the piece itself least of all. Then the piece is not
 * lost by force, even if the engine would rather do something else.
 */
export function canSave(fen: string, square: Square): boolean {
  const piece = pieceAt(fen, square);
  if (!piece || piece.color !== turnOf(fen)) return false;
  for (const [from, squares] of legalDests(fen)) {
    for (const to of squares) {
      const move = applyMove(fen, { from, to, promotion: 'q' });
      if (!move || threatTo(move.fen, from === square ? to : square) >= 1) continue;
      const isInOrder = piecesOf(move.fen).every(
        ({ square: at, type, color }) =>
          color !== piece.color || !'nbrq'.includes(type) || threatTo(move.fen, at) < 2,
      );
      if (isInOrder) return true;
    }
  }
  return false;
}

/** Whether the piece on `from` attacks `square`, or defends it when a piece of its own stands there. */
export function attacks(fen: string, from: Square, square: Square): boolean {
  const piece = pieceAt(fen, from);
  return piece !== null && attackers(fen, square, piece.color).includes(from);
}

/** How many squares the piece on a square can go to, by the way it moves. */
export const reach = (fen: string, square: Square) => freeDests(fen, square).length;

const MINOR_HOMES: Record<Color, [Square, PieceSymbol][]> = {
  w: [
    ['b1', 'n'],
    ['g1', 'n'],
    ['c1', 'b'],
    ['f1', 'b'],
  ],
  b: [
    ['b8', 'n'],
    ['g8', 'n'],
    ['c8', 'b'],
    ['f8', 'b'],
  ],
};

/** Whether a knight or a bishop on this square still stands where it began the game. */
export const isMinorHome = (color: Color, square: Square, type: PieceSymbol) =>
  MINOR_HOMES[color].some(([home, kind]) => home === square && kind === type);

/** How many knights and bishops have not left their first squares. */
export const minorsAtHome = (fen: string, color: Color) =>
  MINOR_HOMES[color].filter(([square, type]) => {
    const piece = pieceAt(fen, square);
    return piece?.type === type && piece.color === color;
  }).length;

/** The opening, for the advice that belongs to it: the first twelve moves, pieces still at home. */
export const isOpening = (fen: string, color: Color) =>
  Number(fen.split(' ')[5]) <= 12 && minorsAtHome(fen, color) >= 2;

/** Few pieces are left, so that the king has nothing to fear in the middle of the board. */
export function isEndgame(fen: string): boolean {
  const pieces = piecesOf(fen);
  const heavy = (color: Color) =>
    pieces.filter((piece) => piece.color === color && 'qrbn'.includes(piece.type)).length;
  return !pieces.some(({ type }) => type === 'q') && heavy('w') <= 2 && heavy('b') <= 2;
}

/** Whether no pawn of the other side can stop or take this pawn on its way. */
export function isPassed(fen: string, { square, color, type }: Standing): boolean {
  return (
    type === 'p' &&
    !piecesOf(fen).some(
      (piece) =>
        piece.type === 'p' &&
        piece.color !== color &&
        Math.abs(fileOf(piece.square) - fileOf(square)) <= 1 &&
        rankFor(piece.square, color) > rankFor(square, color),
    )
  );
}

/** Who stands on the file of a square: no pawn at all, none of `color`, or one of them. */
export function fileState(fen: string, square: Square, color: Color): 'open' | 'half' | 'closed' {
  const pawns = piecesOf(fen).filter(
    (piece) => piece.type === 'p' && piece.square[0] === square[0],
  );
  if (pawns.length === 0) return 'open';
  return pawns.some((pawn) => pawn.color === color) ? 'closed' : 'half';
}

/** The squares between two others, which must lie on one line; null when they do not. */
export function between(from: Square, to: Square): Square[] | null {
  const files = fileOf(to) - fileOf(from);
  const ranks = rankOf(to) - rankOf(from);
  if (files !== 0 && ranks !== 0 && Math.abs(files) !== Math.abs(ranks)) return null;
  const steps = Math.max(Math.abs(files), Math.abs(ranks));
  return Array.from({ length: Math.max(0, steps - 1) }, (_, i) =>
    [
      String.fromCharCode(97 + fileOf(from) + Math.sign(files) * (i + 1)),
      rankOf(from) + Math.sign(ranks) * (i + 1),
    ].join(''),
  );
}

/**
 * The piece that the queen, rook or bishop on `from` pins to its king: it stands alone
 * between the two, so that it cannot leave the line. null when there is none.
 */
export function pinnedBy(fen: string, from: Square): Standing | null {
  const pinner = pieceAt(fen, from);
  if (!pinner || !'qrb'.includes(pinner.type)) return null;
  const king = kingSquare(fen, other(pinner.color));
  const line = king && between(from, king);
  if (!line) return null;
  const isDiagonal = from[0] !== king[0] && from[1] !== king[1];
  if (pinner.type === (isDiagonal ? 'r' : 'b')) return null;
  const standing = line.flatMap((square) => {
    const piece = pieceAt(fen, square);
    return piece ? [{ square, ...piece }] : [];
  });
  return standing.length === 1 && standing[0].color !== pinner.color ? standing[0] : null;
}

/** Whether the side can still castle on one wing or the other, now or later. */
export const canCastleLater = (fen: string, color: Color) =>
  (color === 'w' ? /[KQ]/ : /[kq]/).test(fen.split(' ')[2]);

/** Whether a move is legal for the side whose move it is. */
export const isLegal = (fen: string, uci: string) =>
  legalDests(fen).get(uci.slice(0, 2))?.includes(uci.slice(2, 4)) ?? false;
