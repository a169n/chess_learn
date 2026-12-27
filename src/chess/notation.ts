// How moves are written for the reader. Everything here works on the text of a move in
// SAN, as chess.js writes it; the position is not needed.
import type { PieceSymbol } from './types';

/**
 * The reader's choice of notation: figurines (♘f3), Latin letters as in SAN (Nf3) or
 * Russian letters (Кf3), which are those of Kazakh chess texts too.
 */
export type NotationStyle = 'figurine' | 'latin' | 'russian';

const FIGURINES: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };

// Король, ферзь, ладья, слон, конь. These are Cyrillic letters, though some look Latin.
const RUSSIAN_LETTERS: Record<string, string> = { K: 'Кр', Q: 'Ф', R: 'Л', B: 'С', N: 'К' };

// piece, where it comes from (when SAN needs that), capture, destination, promotion,
// then check or mate and any '!' or '?'.
const MOVE = /^([KQRBN])?([a-h]?[1-8]?)(x?)([a-h][1-8])(?:(=?)([QRBN]))?([+#]?[!?]*)$/;
const CASTLING = /^(O-O(?:-O)?)([+#]?[!?]*)$/;

/**
 * Writes a move in the given style. Figurines replace the piece letter. The Russian style
 * also writes captures with ':' and castling with zeros. Text that is not a move in SAN
 * comes back unchanged.
 */
export function formatSan(san: string, style: NotationStyle): string {
  if (style === 'latin') return san;
  const castling = CASTLING.exec(san);
  if (castling) {
    return style === 'russian' ? castling[1].replaceAll('O', '0') + castling[2] : san;
  }
  const move = MOVE.exec(san);
  if (!move) return san;
  const [, piece, origin, capture, target, equals = '', promoted, marks] = move;
  const letters = style === 'russian' ? RUSSIAN_LETTERS : FIGURINES;
  return [
    piece ? letters[piece] : '',
    origin,
    capture && style === 'russian' ? ':' : capture,
    target,
    equals,
    promoted ? letters[promoted] : '',
    marks,
  ].join('');
}

/**
 * The piece that moves, for drawing its picture in front of the move.
 * null for pawn moves and castling, which are written without a piece letter.
 */
export function sanPiece(san: string): PieceSymbol | null {
  const piece = MOVE.exec(san)?.[1];
  return piece ? (piece.toLowerCase() as PieceSymbol) : null;
}

/**
 * The move number in front of a move: '1.' for ply 1 (White's first move), '1…' for
 * ply 2 (Black's reply), '2.' for ply 3. Empty for ply 0, the position before any move.
 */
export function moveNumberLabel(ply: number): string {
  if (!(ply >= 1)) return '';
  return ply % 2 === 1 ? `${(ply + 1) / 2}.` : `${ply / 2}…`;
}
