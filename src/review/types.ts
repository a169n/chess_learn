// What a review is made of. The comment at the top of './index.ts' says how it is used.
import type { Color, Label, PieceSymbol, Square } from '@/chess';
import type { Score } from '@/engine';

/** What the engine thinks of one position of the game. */
export interface PositionEval {
  /** The position, as the game has it. */
  fen: string;
  /** The depth the lines were found at; 0 where the game is over. */
  depth: number;
  /**
   * The engine's lines, best first: scores from White's side, moves in UCI. Empty where the
   * game is over at this position; the position itself then says how it ended.
   */
  lines: { score: Score; pv: string[] }[];
}

/** Something the engine's lines confirm about a move. Moves are in SAN. */
export type Fact =
  /** The opponent can now give checkmate in `n` moves. */
  | { kind: 'allows-mate'; n: number }
  /** The mover had checkmate in `n` moves, starting with `san`, and it is gone. */
  | { kind: 'missed-mate'; n: number; san: string }
  /** The piece on `square` has no defender and is taken for good. */
  | { kind: 'hangs-piece'; piece: PieceSymbol; square: Square; capturedBy: string }
  /** The reply `after` takes a defended piece, and the mover does not get enough for it. */
  | { kind: 'loses-material'; piece: PieceSymbol; after: string }
  /** The opponent plays `after` and takes the piece with the move behind it, `then`. */
  | { kind: 'loses-next'; piece: PieceSymbol; after: string; then: string }
  /** `san` would have taken a piece and won material. */
  | { kind: 'missed-capture'; piece: PieceSymbol; san: string }
  /** `san` would have won a piece with the move behind it, `then`. */
  | { kind: 'missed-win'; piece: PieceSymbol; san: string; then: string }
  /** Nothing more is confirmed than that `san` was better. */
  | { kind: 'better-move'; san: string };

export interface MoveReview {
  /** The ply of the position after the move, counted as `TreeNode.ply` is: 1 for 1.e4. */
  ply: number;
  color: Color;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  /** The mover's chance of winning, 0 to 100, before the move. */
  winBefore: number;
  /** The mover's chance of winning after the move. */
  winAfter: number;
  /**
   * `winBefore - winAfter`. It can be a little below 0: the engine sees one move further
   * after the move than before it.
   */
  loss: number;
  label: Label;
  /** 0 to 100. */
  accuracy: number;
  /**
   * The engine's first choice and its line in SAN, this move included, up to 6 plies.
   * null only where the engine was not asked: the game was already a dead draw.
   */
  best: { uci: string; san: string; line: string[] } | null;
  /** At most two, most important first. Empty for a move that was as good as the best one. */
  facts: Fact[];
}

export interface GameReview {
  moves: MoveReview[];
  /** 0 to 100 for each side. 100 for a side that has made no move. */
  accuracy: { w: number; b: number };
  counts: { w: Record<Label, number>; b: Record<Label, number> };
  /** `ply` is that of the last named position, counted as `MoveReview.ply` is. */
  opening: { eco: string; name: string; ply: number } | null;
  depth: number;
  /**
   * The evaluations the review was made from: one for the position before the first move
   * and one after each move, so `evals[i + 1]` is the position after `moves[i]`.
   */
  evals: PositionEval[];
}
