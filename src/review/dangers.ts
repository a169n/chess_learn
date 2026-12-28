// The kinds of danger that Tai asks about during a game, apart from how they are found (danger.ts):
// the play page knows these from the start and loads the finding only for whoever wants to be asked.
import type { PieceSymbol, Square } from '@/chess';

export const DANGERS = ['piece', 'fork', 'mate', 'queening', 'stalemate'] as const;
export type DangerKind = (typeof DANGERS)[number];

/** Why a piece that is taken is lost: what the learner is told about it. */
export const LOSSES = ['free', 'little', 'cheaper', 'outnumbered'] as const;
export type Loss = (typeof LOSSES)[number];

export interface Danger {
  kind: DangerKind;
  /** The learner's piece that is at stake: the king at a mate and at a stalemate. */
  piece: PieceSymbol;
  /** Where it is lost; the pawn that queens; null where it is no square. */
  square: Square | null;
  /** What the computer does, one move after the other, in UCI. Two at a fork. */
  moves: string[];
  /** The piece that makes the first of them. */
  by: PieceSymbol | null;
  /** The first of them gives check. */
  isCheck: boolean;
  /** Of a mate: in so many moves. */
  mateIn: number;
  /** It is the piece that has just moved. */
  isMoved: boolean;
  /** Of a piece that is taken. `little`: the move itself took something, `took`, but too little. */
  loss: Loss | null;
  took: PieceSymbol | null;
  /** Of a fork without a check: the piece that is attacked beside `piece`. One of them is saved. */
  other: PieceSymbol | null;
}

const PIECES = ['p', 'n', 'b', 'r', 'q', 'k'];
const isOneOf = (list: readonly unknown[], value: unknown) => list.includes(value);
const isPiece = (value: unknown) => isOneOf(PIECES, value);
const isSquare = (value: unknown) => typeof value === 'string' && /^[a-h][1-8]$/.test(value);

/** Whether a value that was kept in the browser is a danger that can be told. */
export function isDanger(value: unknown): value is Danger {
  if (typeof value !== 'object' || value === null) return false;
  const { kind, piece, square, moves, by, mateIn, loss, took, other } = value as Record<
    string,
    unknown
  >;
  return (
    isOneOf(DANGERS, kind) &&
    isPiece(piece) &&
    (square === null || isSquare(square)) &&
    Array.isArray(moves) &&
    moves.every((move) => typeof move === 'string' && /^([a-h][1-8]){2}[qrbn]?$/.test(move)) &&
    (by === null || isPiece(by)) &&
    typeof mateIn === 'number' &&
    (loss === null || isOneOf(LOSSES, loss)) &&
    (took === null || isPiece(took)) &&
    (other === null || isPiece(other)) &&
    // What the sentences for it are made of.
    (kind === 'stalemate' || moves.length > 0) &&
    (kind !== 'piece' || (by !== null && loss !== null && (loss !== 'little' || took !== null)))
  );
}
