// What is going on in a position: whose move it is, or how the game ended there.
import { positionStatus, type GameTree } from '@/chess';

/** The keys of the texts in `t.analysis.position`. */
export type PositionKind =
  | 'white'
  | 'black'
  | 'whiteInCheck'
  | 'blackInCheck'
  | 'whiteWins'
  | 'blackWins'
  | 'stalemate'
  | 'material'
  | 'threefold'
  | 'fiftyMoves';

export function describePosition(tree: GameTree, id: string): PositionKind {
  const status = positionStatus(tree.get(id).fen);
  const white = status.turn === 'w';
  if (status.isCheckmate) return white ? 'blackWins' : 'whiteWins';
  if (status.isStalemate) return 'stalemate';
  if (status.isInsufficientMaterial) return 'material';
  const rule = tree.drawByRule(id);
  if (rule) return rule === 'threefold' ? 'threefold' : 'fiftyMoves';
  if (status.inCheck) return white ? 'whiteInCheck' : 'blackInCheck';
  return white ? 'white' : 'black';
}

/**
 * The result of a position in which the game is over, for the evaluation bar. A draw that
 * has to be claimed is none: the learner may play on, and the bar shows the evaluation.
 */
export function resultAt(fen: string): 'white' | 'black' | 'draw' | undefined {
  const status = positionStatus(fen);
  if (status.isCheckmate) return status.turn === 'w' ? 'black' : 'white';
  return status.isStalemate || status.isInsufficientMaterial ? 'draw' : undefined;
}
