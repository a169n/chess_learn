// The rules of chess, on top of chess.js. Positions go in and come out as FEN strings.
//
// Two kinds of function live here:
//   - readers of the board (`pieceAt`, `turnOf`, `isPromotion`, `attackers`): they need only
//     the FEN's first field and work on any board, also on lesson drills that are not legal
//     positions (a lone rook, no kings);
//   - the rules (`legalDests`, `applyMove`, `positionStatus`, `kingSquare`): they answer
//     only for positions that `validateFen` accepts and give an empty answer for the rest.
// No function here throws, whatever text it is given.
//
// A FEN from outside is read generously here, more so than the engine reads it. What goes
// to the engine is therefore a position as this module writes it (`normalizeFen`), never
// the text as it came.
//
// `fenFields`, `readPlacement`, `loadChess` and `toMoveResult` are for the other files of
// src/chess; they are not part of what '@/chess' offers.
import { Chess, SQUARES, type Move, type Square as ChessSquare } from 'chess.js';
import type { Color, MoveInput, MoveResult, PieceSymbol, Square } from './types';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface Piece {
  type: PieceSymbol;
  color: Color;
}

const SQUARE = /^[a-h][1-8]$/;
// The pieces as FEN writes them: Black's in lower case, then White's in upper case.
const PIECE_LETTERS = 'pnbrqkPNBRQK';

/**
 * The fields of a FEN as they are written, however many there are. Any white space parts
 * them, as JavaScript counts it: also a no-break space or a byte order mark, which come
 * with text copied from a web page or read from a file. The engine knows fewer kinds.
 */
function writtenFields(fen: string): string[] {
  return typeof fen === 'string' ? fen.trim().split(/\s+/) : [''];
}

/**
 * The fields of a FEN, with the usual defaults for the ones left out: White to move, no
 * castling, no en passant, counters 0 and 1. So a FEN given as its first field alone reads
 * as that board with White to move.
 */
export function fenFields(fen: string): string[] {
  const fields = writtenFields(fen);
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
        const letter = PIECE_LETTERS.indexOf(char);
        if (letter === -1) return null;
        const type = PIECE_LETTERS[letter % 6] as PieceSymbol;
        board.push({ type, color: letter < 6 ? 'b' : 'w' });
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

// Where the king and the rook stand while a side may still castle.
const CASTLING_SQUARES: Record<string, { king: Square; rook: Square; color: Color }> = {
  K: { king: 'e1', rook: 'h1', color: 'w' },
  Q: { king: 'e1', rook: 'a1', color: 'w' },
  k: { king: 'e8', rook: 'h8', color: 'b' },
  q: { king: 'e8', rook: 'a8', color: 'b' },
};

/**
 * The six fields of a legal position, tidied, or the reason in plain English why the FEN
 * is not one.
 *
 * Every position the engine refuses is refused here. That matters: the engine's program
 * ends for good when it is sent a position it refuses (`Position::set` in the source of
 * the vendored Stockfish; rules.engine.test.ts tries it).
 *
 * Tidied away are castling rights and an en passant square that the pieces do not allow.
 * chess.js would keep both and invent moves from them: a king that "castles" from d4
 * without a rook, an en passant capture of a knight. The engine drops them as well, but
 * not every castling right that is dropped here. It also plays Chess960, and there "K"
 * and "Q" mean castling with the outermost rook on that side of the king, which may
 * stand on any square of its first rank but the corners. Here a right stays only while
 * the king and the rook stand where they start a game of chess.
 *
 * So the text that is accepted here is not yet text for the engine; the tidied fields
 * are. See `normalizeFen`.
 */
function readPosition(fen: string): string[] | string {
  const written = writtenFields(fen).length;
  const [placement, turn, castling, enPassant, halfmoves, moveNumber] = fenFields(fen);
  if (written > 6) return 'A FEN has six fields; this text has more.';
  const board = readPlacement(placement);
  if (!board) return 'The first field must describe eight ranks of eight squares.';
  // The fields after it may be left out, as chess.js and the engine allow. The side to
  // move may not: a board alone is not a position.
  if (written < 2 || (turn !== 'w' && turn !== 'b')) {
    return 'After the board a FEN names the side to move: "w" or "b".';
  }
  if (!/^(-|[KQkq]{1,4})$/.test(castling) || new Set(castling).size !== castling.length) {
    return 'The castling field must be "-" or letters from "KQkq".';
  }
  // Only a pawn of the side that has just moved can have passed a square.
  if (!(turn === 'w' ? /^(-|[a-h]6)$/ : /^(-|[a-h]3)$/).test(enPassant)) {
    return 'The en passant field must be "-" or a square the last move can have passed.';
  }
  if (!/^\d{1,4}$/.test(halfmoves) || !/^\d{1,4}$/.test(moveNumber)) {
    return 'The last two fields must be whole numbers below 10000.';
  }

  const at = (square: Square) => board[boardIndex(square)];
  const is = (square: Square, type: PieceSymbol, color: Color) =>
    at(square)?.type === type && at(square)?.color === color;
  for (const color of ['w', 'b'] as const) {
    const count = (type: PieceSymbol) =>
      board.filter((piece) => piece?.color === color && piece.type === type).length;
    if (count('k') !== 1) return 'Each side must have exactly one king.';
    // Every queen after the first and every rook, bishop or knight after the second was a
    // pawn once. This also keeps a side to 16 pieces.
    const promoted =
      Math.max(0, count('q') - 1) +
      Math.max(0, count('r') - 2) +
      Math.max(0, count('b') - 2) +
      Math.max(0, count('n') - 2);
    if (count('p') + promoted > 8) {
      return 'A side cannot have more pieces than its eight pawns can have become.';
    }
  }
  if ([...board.slice(0, 8), ...board.slice(56)].some((piece) => piece?.type === 'p')) {
    return 'A pawn cannot stand on the first or the last rank.';
  }

  const rights = [...castling].filter((right) => {
    const squares = CASTLING_SQUARES[right];
    return squares && is(squares.king, 'k', squares.color) && is(squares.rook, 'r', squares.color);
  });
  // A pawn has just gone two squares over the en passant square: it stands beyond it, and
  // the square and the one it came from are empty.
  const file = enPassant[0];
  const [from, to, mover] = turn === 'w' ? (['7', '5', 'b'] as const) : (['2', '4', 'w'] as const);
  const passed =
    enPassant !== '-' && !at(file + from) && !at(enPassant) && is(file + to, 'p', mover);

  return [
    placement,
    turn,
    rights.join('') || '-',
    passed ? enPassant : '-',
    halfmoves,
    // Some programs count moves from 0; the first move of a game is move 1.
    String(Math.max(1, Number(moveNumber))),
  ];
}

/** A chess.js game at this position, or the reason why the position is not legal. */
function load(fen: string): Chess | string {
  const position = readPosition(fen);
  if (typeof position === 'string') return position;
  const turn = position[1] as Color;
  try {
    const chess = new Chess(position.join(' '));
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
 * The FEN of a legal position as this module writes it, which is how chess.js writes it:
 * all six fields with one space between them, the castling rights in the order KQkq and
 * only those the pieces allow, the en passant square only when a pawn can really capture
 * there. null when the position is not legal.
 *
 * This is the text to send to the engine for a position that came from outside (typed,
 * pasted, read from a file or from the address of a page): the engine reads it just as
 * this module does. That cannot be said of the text as it came, even when `validateFen`
 * accepts it.
 */
export function normalizeFen(fen: string): string | null {
  return loadChess(fen)?.fen() ?? null;
}

/**
 * Says whether the FEN is a legal chess position, as far as the position itself shows:
 * well-formed fields, one king each, no pawn on the first or last rank, no more pieces
 * than a side can have, and the side that is not to move not in check. A board that is
 * only shown (a drill without kings, a first field alone) is not a position: `error`
 * says in plain English what is wrong.
 *
 * The text is read generously: the last four fields may be left out, any white space
 * may part the fields, and castling rights and an en passant square that the pieces do
 * not allow are accepted and ignored. The positions this module gives back are written
 * without them.
 *
 * A FEN that fails must not be sent to the engine: it can end the engine's program. One
 * that passes must not be sent as it came either, because the engine reads less
 * generously. White space that it does not know (a no-break space, a byte order mark)
 * can end its program too, and some castling letters that are ignored here give it a
 * right to castle (see `readPosition`). Send what `normalizeFen` makes of the text.
 * That, and the legal positions this module writes itself (`MoveResult.fen`,
 * `ParsedGame.startFen`, `TreeNode.fen`), are written just as the engine reads them.
 * Only the root of a `GameTree` made from text that is not a legal position holds that
 * text as it came; it fails here like any such text.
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
  // again: in a middlegame that takes ten times as long, a few milliseconds on a computer
  // and more on a phone, for something a board may ask for on every redraw.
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

/** The piece that stands on the square of a move, as the board names it: 'wR'. */
export function pieceOf({ color, piece, promotion }: MoveResult): string {
  return color + (promotion ?? piece).toUpperCase();
}

/** The square of the king that a move has mated. */
export function matedBy({ fen, color, isCheckmate }: MoveResult): Square | null {
  return isCheckmate ? kingSquare(fen, color === 'w' ? 'b' : 'w') : null;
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
  /** How many moves the side to move has; a promotion counts once for each piece. */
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
