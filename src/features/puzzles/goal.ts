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
  /** A gain that no single piece stands for: a rook for a bishop, say, or a queen for two pieces. */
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
 * The most valuable piece the learner takes that the gain pays for. A piece that was traded for
 * one of its kind is not won. Nor is any named when it would mislead: where a queen is won for
 * a bishop, and a pawn with it, the pawn is not what there is to look for.
 */
function bestPrize(taken: Prize[], lost: PieceSymbol[], gain: number): Prize | undefined {
  const won = [...taken];
  for (const piece of lost) {
    const traded = won.indexOf(piece as Prize);
    if (traded >= 0) won.splice(traded, 1);
  }
  won.sort((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a]);
  const prize = won.find((piece) => PIECE_VALUE[piece] <= gain);
  if (!prize) return undefined;
  return prize === won[0] || gain - PIECE_VALUE[prize] <= 1 ? prize : undefined;
}
