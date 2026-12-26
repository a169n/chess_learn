// The rules of chess, on top of chess.js. Positions go in and come out as FEN strings.
//
// Two kinds of function live here:
//   - readers of the FEN text (`pieceAt`, `turnOf`, `isPromotion`): they work on any board,
//     also on lesson drills that are not legal positions (a lone rook, no kings);
//   - the rules (`legalDests`, `applyMove`, `positionStatus`, `kingSquare`): they answer
//     only for legal positions and give an empty answer for everything else.
// No function here throws, whatever text it is given.
import { Chess, SQUARES, type Move, type Square as ChessSquare } from 'chess.js';
import type { Color, MoveInput, MoveResult, PieceSymbol, Square } from './types';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface Piece {
  type: PieceSymbol;
  color: Color;
}

const SQUARE = /^[a-h][1-8]$/;

/**
 * The fields of a FEN. Missing ones take their usual defaults: White to move, no castling,
 * no en passant, counters 0 and 1. So a FEN given as its first field alone still reads.
 */
export function fenFields(fen: string): string[] {
  const fields = typeof fen === 'string' ? fen.trim().split(/\s+/) : [''];
  return [...fields, ...['w', '-', '-', '0', '1'].slice(Math.max(0, fields.length - 1))];
}

/**
 * The 64 squares of a placement field, from a8 along each rank down to h1.
 * null when the field does not describe eight ranks of eight squares.
 */
export function readPlacement(placement: string): (Piece | null)[] | null {
  const ranks = placement.split('/');
  if (ranks.length !== 8) return null;
  const board: (Piece | null)[] = [];
  for (const rank of ranks) {
    let files = 0;
    let afterDigit = false;
    for (const char of rank) {
      if (char >= '1' && char <= '8') {
        if (afterDigit) return null;
        for (let i = 0; i < Number(char); i++) board.push(null);
        files += Number(char);
        afterDigit = true;
      } else {
        const type = char.toLowerCase();
        if (!'pnbrqk'.includes(type)) return null;
        board.push({ type: type as PieceSymbol, color: char === type ? 'b' : 'w' });
        files += 1;
        afterDigit = false;
      }
    }
    if (files !== 8) return null;
  }
  return board;
}

/** The place of a square in the list `readPlacement` returns. */
function boardIndex(square: Square): number {
  return (8 - Number(square[1])) * 8 + (square.charCodeAt(0) - 97);
}

const CASTLING_SQUARES: Record<string, { king: Square; rook: Square; color: Color }> = {
  K: { king: 'e1', rook: 'h1', color: 'w' },
  Q: { king: 'e1', rook: 'a1', color: 'w' },
  k: { king: 'e8', rook: 'h8', color: 'b' },
  q: { king: 'e8', rook: 'a8', color: 'b' },
};

/**
 * What stops these FEN fields from being a legal position, in plain English, or null.
 * chess.js checks less than this, and on what it lets through it invents moves: a king
 * that "castles" from d4, an en passant capture of a knight, the capture of a king.
 */
function findFault(fields: string[]): string | null {
  const [placement, turn, castling, enPassant, halfmoves, moveNumber] = fields;
  if (fields.length > 6) return 'A FEN has six fields; this text has more.';
  const board = readPlacement(placement);
  if (!board) return 'The first field must describe eight ranks of eight squares.';
  if (turn !== 'w' && turn !== 'b') return 'The side to move must be "w" or "b".';
  if (!/^(-|[KQkq]{1,4})$/.test(castling) || new Set(castling).size !== castling.length) {
    return 'The castling field must be "-" or letters from "KQkq".';
  }
  if (!/^(-|[a-h][36])$/.test(enPassant)) {
    return 'The en passant field must be "-" or a square on the third or sixth rank.';
  }
  if (!/^\d{1,5}$/.test(halfmoves) || !/^\d{1,5}$/.test(moveNumber)) {
    return 'The last two fields must be whole numbers.';
  }

  const at = (square: Square) => board[boardIndex(square)];
  const is = (square: Square, type: PieceSymbol, color: Color) =>
    at(square)?.type === type && at(square)?.color === color;
  for (const color of ['w', 'b'] as const) {
    const own = board.filter((piece) => piece?.color === color);
    if (own.filter((piece) => piece?.type === 'k').length !== 1) {
      return 'Each side must have exactly one king.';
    }
    if (own.length > 16 || own.filter((piece) => piece?.type === 'p').length > 8) {
      return 'A side cannot have more than 16 pieces or more than 8 pawns.';
    }
  }
  if ([...board.slice(0, 8), ...board.slice(56)].some((piece) => piece?.type === 'p')) {
    return 'A pawn cannot stand on the first or the last rank.';
  }
  for (const right of castling === '-' ? '' : castling) {
    const { king, rook, color } = CASTLING_SQUARES[right];
    if (!is(king, 'k', color) || !is(rook, 'r', color)) {
      return 'The castling rights need the king and the rook on their starting squares.';
    }
  }
  if (enPassant !== '-') {
    // The pawn that can be taken has just gone two squares, over the en passant square.
    const file = enPassant[0];
    const [from, over, to] = turn === 'w' ? ['7', '6', '5'] : ['2', '3', '4'];
    const mover: Color = turn === 'w' ? 'b' : 'w';
    if (over !== enPassant[1] || at(file + from) || at(file + over) || !is(file + to, 'p', mover)) {
      return 'The en passant square must be the one a pawn has just passed over.';
    }
  }
  return null;
}

/** A chess.js game at this position, or the reason why the position is not legal. */
function load(fen: string): Chess | string {
  const fields = fenFields(fen);
  const fault = findFault(fields);
  if (fault) return fault;
  const turn = fields[1] as Color;
  // Some programs count moves from 0; the first move of a game is move 1.
  fields[5] = String(Math.max(1, Number(fields[5])));
  try {
    const chess = new Chess(fields.join(' '));
    const [waiting] = chess.findPiece({ type: 'k', color: turn === 'w' ? 'b' : 'w' });
    if (chess.isAttacked(waiting, turn)) {
      return 'The side that is not to move is in check.';
    }
    return chess;
  } catch (error) {
    return error instanceof Error ? error.message : 'The position is not legal.';
  }
}

/** A chess.js game at this position, or null when the position is not legal. */
export function loadChess(fen: string): Chess | null {
  const loaded = load(fen);
  return typeof loaded === 'string' ? null : loaded;
}

/**
 * The FEN of a legal position with all six fields, as chess.js writes it: the en passant
 * square only when a pawn can really capture there. null when the position is not legal.
 */
export function normalizeFen(fen: string): string | null {
  return loadChess(fen)?.fen() ?? null;
}

/**
 * Says whether the FEN is a legal chess position. Positions that only show a board
 * (a drill without kings) are not: `error` says in plain English what is wrong.
 */
export function validateFen(fen: string): { ok: true } | { ok: false; error: string } {
  const loaded = load(fen);
  return typeof loaded === 'string' ? { ok: false, error: loaded } : { ok: true };
}

/** The square a move in SAN ends on; `from` is needed for castling, which names no square. */
function destinationOf(san: string, from: Square): Square {
  if (san.startsWith('O-O-O')) return `c${from[1]}`;
  if (san.startsWith('O-O')) return `g${from[1]}`;
  return /([a-h][1-8])(?:=[NBRQ])?[+#]?$/.exec(san)?.[1] ?? '';
}

/** The squares each piece of the side to move can go to. Empty when the position is not legal. */
export function legalDests(fen: string): Map<Square, Square[]> {
  const dests = new Map<Square, Square[]>();
  const chess = loadChess(fen);
  if (!chess) return dests;
  const turn = chess.turn();
  // The moves are asked for square by square, as SAN. chess.js can also list them as
  // objects with both squares, but it builds each object by generating every legal move
  // again, which makes that some 25 times slower: too slow to run while a piece is dragged.
  for (const from of SQUARES) {
    if (chess.get(from)?.color !== turn) continue;
    const squares: Square[] = [];
    for (const san of chess.moves({ square: from })) {
      const to = destinationOf(san, from);
      // A promotion comes four times, once for each piece.
      if (!squares.includes(to)) squares.push(to);
    }
    if (squares.length > 0) dests.set(from, squares);
  }
  return dests;
}

/**
 * True when the piece on `from` is a pawn and `to` is on its last rank, so the mover has to
 * choose a piece. Whether the move is legal is not checked.
 */
export function isPromotion(fen: string, from: Square, to: Square): boolean {
  const piece = pieceAt(fen, from);
  if (piece?.type !== 'p' || !SQUARE.test(to)) return false;
  return to[1] === (piece.color === 'w' ? '8' : '1');
}

/** What chess.js says about a move it has made, in this project's words. */
export function toMoveResult(move: Move): MoveResult {
  const result: MoveResult = {
    fen: move.after,
    san: move.san,
    uci: move.lan,
    from: move.from,
    to: move.to,
    piece: move.piece,
    color: move.color,
    isCapture: move.captured !== undefined,
    isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
    isEnPassant: move.isEnPassant(),
    isCheck: /[+#]$/.test(move.san),
    isCheckmate: move.san.endsWith('#'),
  };
  if (move.captured) result.captured = move.captured;
  if (move.promotion) result.promotion = move.promotion;
  return result;
}

/** A move in the form chess.js takes: squares for UCI text and for objects, otherwise SAN. */
function readMove(move: MoveInput | string): MoveInput | string {
  if (typeof move !== 'string') {
    return { from: move.from, to: move.to, promotion: move.promotion };
  }
  const text = move.trim();
  const uci = /^([a-h][1-8])([a-h][1-8])([qrbn]?)$/.exec(text);
  if (uci) {
    return { from: uci[1], to: uci[2], promotion: uci[3] ? (uci[3] as PieceSymbol) : undefined };
  }
  // Castling is also written with zeros.
  return text.replace(/^0-0(-0)?/, (zeros) => zeros.replaceAll('0', 'O'));
}

/**
 * Plays a move and returns it with the new position, or null when the move is not legal
 * there. `move` is squares, SAN ('Nf3', 'exd5', 'O-O') or UCI ('g1f3', 'e7e8q').
 * A promotion needs its piece; on any other move a promotion piece is ignored.
 */
export function applyMove(fen: string, move: MoveInput | string): MoveResult | null {
  const chess = loadChess(fen);
  if (!chess) return null;
  try {
    // Strict: text must be exactly a move, not something that merely contains one.
    const made = chess.move(readMove(move), { strict: true });
    // chess.js reads '--' as a pass, which is not a move in a game.
    return made.san === '--' ? null : toMoveResult(made);
  } catch {
    return null;
  }
}

/** The side to move: Black when the second field says so, otherwise White. */
export function turnOf(fen: string): Color {
  return fenFields(fen)[1] === 'b' ? 'b' : 'w';
}

/** The piece on a square, read from the FEN's first field. */
export function pieceAt(fen: string, square: Square): Piece | null {
  if (typeof square !== 'string' || !SQUARE.test(square)) return null;
  const board = readPlacement(fenFields(fen)[0]);
  return board?.[boardIndex(square)] ?? null;
}

/** Where the king of that colour stands. null when the position is not legal. */
export function kingSquare(fen: string, color: Color): Square | null {
  const chess = loadChess(fen);
  if (!chess || (color !== 'w' && color !== 'b')) return null;
  return chess.findPiece({ type: 'k', color })[0] ?? null;
}

export interface PositionStatus {
  turn: Color;
  inCheck: boolean;
  /** The square of the king that is in check, for highlighting it. */
  checkSquare: Square | null;
  isCheckmate: boolean;
  isStalemate: boolean;
  /** Neither side has enough pieces left to give checkmate. */
  isInsufficientMaterial: boolean;
  legalMoveCount: number;
}

/**
 * Whose move it is and whether the game is over there. For a position that is not legal
 * only `turn` means anything: every flag is false and there are no legal moves.
 */
export function positionStatus(fen: string): PositionStatus {
  const chess = loadChess(fen);
  if (!chess) {
    return {
      turn: turnOf(fen),
      inCheck: false,
      checkSquare: null,
      isCheckmate: false,
      isStalemate: false,
      isInsufficientMaterial: false,
      legalMoveCount: 0,
    };
  }
  const turn = chess.turn();
  const inCheck = chess.isCheck();
  const legalMoveCount = chess.moves().length;
  return {
    turn,
    inCheck,
    checkSquare: inCheck ? (chess.findPiece({ type: 'k', color: turn })[0] ?? null) : null,
    isCheckmate: inCheck && legalMoveCount === 0,
    isStalemate: !inCheck && legalMoveCount === 0,
    isInsufficientMaterial: chess.isInsufficientMaterial(),
    legalMoveCount,
  };
}

/**
 * The squares of the pieces of colour `by` that attack `square`, in board order from a8 to
 * h1. A piece defending a piece of its own colour counts, and so does a pinned piece.
 * Attacks depend only on where the pieces stand, so this works on any board, also on one
 * without kings (of several kings of one colour only the first is seen).
 */
export function attackers(fen: string, square: Square, by: Color): Square[] {
  if (typeof square !== 'string' || !SQUARE.test(square)) return [];
  if (by !== 'w' && by !== 'b') return [];
  const placement = fenFields(fen)[0];
  if (!readPlacement(placement)) return [];
  try {
    const chess = new Chess(`${placement} w - - 0 1`, { skipValidation: true });
    return chess.attackers(square as ChessSquare, by);
  } catch {
    return [];
  }
}
