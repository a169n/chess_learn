// How the pieces move, without the rest of the rules: for boards that are not chess
// positions. A lesson drill shows one rook and a few stars, with no kings and nobody's
// turn, and still has to know where that rook can go. rules.ts answers only for legal
// positions; this file answers for any board it can read.
//
// What is left out on purpose: whose turn it is, check (a king may step onto an attacked
// square and a pinned piece may move), castling, en passant and promotion.
import { fenFields, readPlacement, type Piece } from './rules';
import type { Square } from './types';

const SQUARE = /^[a-h][1-8]$/;

/** One step on the board: so many files to the right and so many ranks up, as White sees it. */
type Step = readonly [files: number, ranks: number];

const STRAIGHT: readonly Step[] = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
];
const DIAGONAL: readonly Step[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const ALL_WAYS: readonly Step[] = [...STRAIGHT, ...DIAGONAL];
const KNIGHT_JUMPS: readonly Step[] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

/** The pieces that run along a line until something stops them, and their lines. */
const LINES: Partial<Record<Piece['type'], readonly Step[]>> = {
  r: STRAIGHT,
  b: DIAGONAL,
  q: ALL_WAYS,
};

/** A board as `readPlacement` gives it: 64 squares from a8 along each rank down to h1. */
type Board = (Piece | null)[];

/** Files and ranks are counted from 0 here: a1 is file 0, rank 0. */
function isOnBoard(file: number, rank: number): boolean {
  return file >= 0 && file < 8 && rank >= 0 && rank < 8;
}

function indexOf(file: number, rank: number): number {
  return (7 - rank) * 8 + file;
}

function nameOf(file: number, rank: number): Square {
  return String.fromCharCode(97 + file) + String(rank + 1);
}

/** Where a square is: its file and its rank, or null when the name is not a square. */
function locate(square: Square): { file: number; rank: number } | null {
  if (typeof square !== 'string' || !SQUARE.test(square)) return null;
  return { file: square.charCodeAt(0) - 97, rank: Number(square[1]) - 1 };
}

/** The first field of a FEN from 64 squares; the reverse of `readPlacement`. */
function writePlacement(board: Board): string {
  const ranks: string[] = [];
  for (let start = 0; start < 64; start += 8) {
    let rank = '';
    let empty = 0;
    for (const piece of board.slice(start, start + 8)) {
      if (!piece) {
        empty += 1;
        continue;
      }
      if (empty > 0) rank += String(empty);
      empty = 0;
      rank += piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
    }
    ranks.push(empty > 0 ? rank + String(empty) : rank);
  }
  return ranks.join('/');
}

/**
 * The squares the piece on `from` can go to, by the way that kind of piece moves and by
 * nothing else. `placement` is a FEN or only its first field; the board need not be a
 * legal position.
 *
 * A rook, a bishop and a queen run along their lines up to the first piece in the way,
 * and onto its square when it is an enemy piece (a capture). A knight jumps and a king
 * steps one square, onto any square that does not hold a piece of their own colour. A
 * pawn moves one square forward onto an empty square, or two from its start rank when
 * both are empty, and captures one square diagonally forward. White's pawns go up the
 * board and Black's go down.
 *
 * There are no check rules, no castling and no en passant, and it does not matter whose
 * turn the FEN names. The squares come in the order of their names: a1, a2, … h8.
 * Empty for an empty square, for a name that is not a square and for a board that
 * cannot be read.
 */
export function freeDests(placement: string, from: Square): Square[] {
  const board = readPlacement(fenFields(placement)[0]);
  const start = locate(from);
  if (!board || !start) return [];
  const { file, rank } = start;
  const piece = board[indexOf(file, rank)];
  if (!piece) return [];

  const dests: Square[] = [];
  /** What stands so many steps away: a piece, null for an empty square, undefined off the board. */
  const look = ([files, ranks]: Step, steps = 1): Piece | null | undefined =>
    isOnBoard(file + files * steps, rank + ranks * steps)
      ? board[indexOf(file + files * steps, rank + ranks * steps)]
      : undefined;
  const add = ([files, ranks]: Step, steps = 1): void => {
    dests.push(nameOf(file + files * steps, rank + ranks * steps));
  };
  const isEnemy = (other: Piece | null | undefined): boolean =>
    other !== null && other !== undefined && other.color !== piece.color;

  const lines = LINES[piece.type];
  if (lines) {
    for (const line of lines) {
      let steps = 1;
      while (look(line, steps) === null) add(line, steps++);
      if (isEnemy(look(line, steps))) add(line, steps);
    }
  } else if (piece.type === 'n' || piece.type === 'k') {
    for (const step of piece.type === 'n' ? KNIGHT_JUMPS : ALL_WAYS) {
      const target = look(step);
      if (target === null || isEnemy(target)) add(step);
    }
  } else {
    const forward = piece.color === 'w' ? 1 : -1;
    const startRank = piece.color === 'w' ? 1 : 6;
    if (look([0, forward]) === null) {
      add([0, forward]);
      if (rank === startRank && look([0, forward], 2) === null) add([0, forward], 2);
    }
    for (const capture of [[-1, forward] as const, [1, forward] as const]) {
      if (isEnemy(look(capture))) add(capture);
    }
  }
  return dests.sort();
}

/**
 * The board after the piece on `from` has gone to `to`: the new first field of a FEN.
 * Whatever stood on `to` disappears, which is how a capture looks. `placement` is a FEN
 * or only its first field; of a whole FEN only the first field comes back.
 *
 * Whether the piece can move like that is not checked: ask `freeDests` first. A pawn
 * that reaches its last rank stays a pawn. When there is nothing to move (an empty
 * square, a name that is not a square, a board that cannot be read), the first field
 * comes back as it was.
 */
export function movePiece(placement: string, from: Square, to: Square): string {
  const field = fenFields(placement)[0];
  const board = readPlacement(field);
  const start = locate(from);
  const end = locate(to);
  if (!board || !start || !end || from === to) return field;
  const piece = board[indexOf(start.file, start.rank)];
  if (!piece) return field;
  board[indexOf(end.file, end.rank)] = piece;
  board[indexOf(start.file, start.rank)] = null;
  return writePlacement(board);
}
