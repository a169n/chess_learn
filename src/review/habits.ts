// What was wrong with a move that loses nothing at once: a piece that is driven about, a
// king without cover, the usual errors of the opening. The rules of chess and the engine's
// reply confirm each of them, and none is said where the best move does the same.
import { PIECE_VALUE, kingSquare } from '@/chess';
import type { MoveResult, PieceSymbol } from '@/chess';
import {
  attacks,
  between,
  canCastleLater,
  isMinorHome,
  isOpening,
  minorsAtHome,
  piecesOf,
  pinnedBy,
  reach,
  threatTo,
} from './board';
import type { Deed, Fact } from './types';

/** So many knights and bishops at home make a move of another piece too early. */
const STILL_AT_HOME = 3;

/** What the opponent's best reply does to a piece or to the king. */
function afterReply(
  fen: string,
  move: MoveResult,
  expected: MoveResult[],
  line: MoveResult[],
): Fact | null {
  const [reply, answer] = line;
  if (!reply || !answer) return null;
  // A reply that the best move allows as well is no fault of this one, unless it is an attack
  // only here.
  const [best, inBest] = expected;
  const isSame = reply.uci === inBest?.uci;
  const king = kingSquare(reply.fen, move.color);

  if (!isSame && reply.isCheck && king && move.piece !== 'k') {
    const line = between(reply.to, king);
    const opened = line?.includes(move.from) && attacks(reply.fen, reply.to, king);
    if (opened) return { kind: 'opens-king', after: reply.san };
  }
  if (
    !isSame &&
    reply.isCheck &&
    // A king that takes back a queen has not been driven out.
    !reply.isCapture &&
    answer.piece === 'k' &&
    !answer.isCastle &&
    canCastleLater(reply.fen, move.color) &&
    // After the best move the king keeps the right, at least for now.
    canCastleLater(expected[2]?.fen ?? expected[0].fen, move.color) &&
    piecesOf(reply.fen).some(({ type, color }) => type === 'q' && color === reply.color)
  ) {
    return { kind: 'no-castling', after: reply.san };
  }
  if (!reply.isCapture && !answer.isCapture && !reply.isCheck && answer.piece !== 'k') {
    const { from: square, piece } = answer;
    // The same piece after the best move.
    const stoodOn = square === move.to ? move.from : square;
    const stands = stoodOn === best.from ? best.to : stoodOn;
    const isHitAnyway =
      isSame && attacks(inBest.fen, inBest.to, stands) && threatTo(inBest.fen, stands) >= 1;
    const isHit =
      !isHitAnyway &&
      attacks(reply.fen, reply.to, square) &&
      threatTo(reply.fen, square) >= 1 &&
      threatTo(move.fen, square) < 1;
    if (isHit && square === move.to) {
      return piece === 'q' && isOpening(fen, move.color)
        ? { kind: 'early-queen', after: reply.san }
        : { kind: 'loses-time', piece, after: reply.san };
    }
    if (isHit && piece !== 'p' && threatTo(fen, square) < 1) {
      return { kind: 'loses-time', piece, square, after: reply.san };
    }
  }
  const pinned = isSame ? null : pinnedBy(reply.fen, reply.to);
  const isFixed = pinned && !attacks(reply.fen, pinned.square, reply.to) && !reply.isCapture;
  if (isFixed && PIECE_VALUE[pinned.type] >= 3) {
    return { kind: 'gets-pinned', piece: pinned.type, square: pinned.square, after: reply.san };
  }
  return null;
}

/** Whether the piece that moves has moved before, and the squares it stood on say so. */
function hasMoved(history: MoveResult[], move: MoveResult): boolean {
  return history.some((earlier) => earlier.color === move.color && earlier.to === move.from);
}

const HELPS: Deed['kind'][] = ['develops', 'centre', 'castles', 'opens-way'];

/** The advice of the opening, where the best move follows it and the played move does not. */
function inOpening(
  fen: string,
  move: MoveResult,
  deeds: Deed[],
  history: MoveResult[],
): Fact | null {
  const { piece, color } = move;
  const home = minorsAtHome(move.fen, color);
  const isFree = !move.isCapture && !move.isCheck && !move.isCastle;
  if (!isOpening(fen, color) || !isFree || threatTo(fen, move.from) >= 1) return null;
  if (!deeds.some(({ kind }) => HELPS.includes(kind))) return null;
  const isFirst = isMinorHome(color, move.from, piece);
  if ((piece === 'n' || piece === 'b') && !isFirst && home >= 2 && hasMoved(history, move)) {
    return { kind: 'same-piece', piece };
  }
  const heavy: PieceSymbol[] = ['q', 'r', 'k'];
  if (heavy.includes(piece) && home >= STILL_AT_HOME) return { kind: 'too-early', piece };
  const isEdge = move.to[0] === 'a' || move.to[0] === 'h';
  if (piece === 'n' && isEdge) {
    return { kind: 'edge-knight', square: move.to, squares: knightSquares(move.to) };
  }
  if (piece === 'p' && isEdge) return { kind: 'edge-pawn' };
  return null;
}

/** How many squares a knight controls from a square, whatever stands there. */
const knightSquares = (square: string) => reach(emptyWithKnight(square), square);

function emptyWithKnight(square: string): string {
  const file = square.charCodeAt(0) - 97;
  const row = `${file || ''}N${7 - file || ''}`;
  return [8, 7, 6, 5, 4, 3, 2, 1].map((rank) => (rank === Number(square[1]) ? row : '8')).join('/');
}

/** The one thing to say against a move that loses no material; null when nothing is certain. */
export function habitOf(
  fen: string,
  move: MoveResult,
  expected: MoveResult[],
  line: MoveResult[],
  { deeds, history }: { deeds: Deed[]; history: MoveResult[] },
): Fact | null {
  const reply = afterReply(fen, move, expected, line);
  if (reply) return reply;
  if (
    move.piece === 'k' &&
    !move.isCastle &&
    canCastleLater(fen, move.color) &&
    canCastleLater(expected[2]?.fen ?? expected[0].fen, move.color) &&
    piecesOf(fen).filter(({ type }) => type === 'q').length === 2
  ) {
    return { kind: 'no-castling' };
  }
  return inOpening(fen, move, deeds, history);
}
