// What the learner is asked to do in a puzzle, reckoned from its solution: "Can you find mate in
// two?", "Can you win a rook?". What it says is true of the solution and of nothing else: the
// themes of a puzzle, which Lichess has worked out, are not used.
//
//     goalOf(solver.solution)   // { kind: 'win', piece: 'r' }
import { type MoveResult, PIECE_VALUE, type PieceSymbol, materialBalance } from '@/chess';

/** A piece that can be won. */
export type Prize = Exclude<PieceSymbol, 'k'>;

export type Goal =
  /** The last move gives checkmate. `moves` counts the learner's own. */
  | { kind: 'mate'; moves: number }
  /** The learner ends up ahead by at least the value of this piece, which they take. */
  | { kind: 'win'; piece: Prize }
  /** The gain comes from a pawn that is promoted. */
  | { kind: 'promote' }
  /** A gain smaller than any piece that is taken: a rook for a bishop, say. */
  | { kind: 'material' }
  /** Nothing is won. */
  | { kind: 'best' };

/** `solution` is every move of the puzzle, the opponent's first one included. */
export function goalOf(solution: readonly MoveResult[]): Goal {
  const last = solution[solution.length - 1];
  if (last.isCheckmate) return { kind: 'mate', moves: solution.length / 2 };

  // From the position to solve, the one after the opponent's first move, to the last one.
  const side = last.color === 'w' ? 1 : -1;
  const gain = side * (materialBalance(last.fen) - materialBalance(solution[0].fen));
  if (gain <= 0) return { kind: 'best' };

  const taken: Prize[] = [];
  const lost: PieceSymbol[] = [];
  // Where the pieces stand that the learner's pawns have become, and what each has brought.
  const promoted = new Map<string, number>();
  for (const move of solution.slice(1)) {
    if (move.color === last.color) {
      if (move.captured) taken.push(move.captured as Prize);
      const brought = move.promotion ? PIECE_VALUE[move.promotion] - 1 : promoted.get(move.from);
      promoted.delete(move.from);
      if (brought !== undefined) promoted.set(move.to, brought);
    } else {
      if (move.captured) lost.push(move.captured);
      promoted.delete(move.to);
    }
  }

  // What a promotion has brought pays for no piece that was taken.
  const byPromotion = [...promoted.values()].reduce((sum, value) => sum + value, 0);
  const prize = bestPrize(taken, lost, gain - byPromotion);
  if (prize && !(prize === 'p' && byPromotion > 0)) return { kind: 'win', piece: prize };
  return { kind: byPromotion > 0 ? 'promote' : 'material' };
}

/**
 * The most valuable piece among those taken that is worth no more than the gain. A bishop and
 * a knight are worth the same: then it is the one of which more were taken than lost.
 */
function bestPrize(taken: Prize[], lost: PieceSymbol[], gain: number): Prize | undefined {
  const count = (pieces: PieceSymbol[], piece: Prize) => pieces.filter((p) => p === piece).length;
  const ahead = (piece: Prize) => count(taken, piece) - count(lost, piece);
  return taken
    .filter((piece) => PIECE_VALUE[piece] <= gain)
    .sort((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a] || ahead(b) - ahead(a))[0];
}
