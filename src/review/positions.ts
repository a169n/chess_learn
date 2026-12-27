// One evaluated position: how the game ended there, or what the engine thinks of it.
import { positionStatus } from '@/chess';
import { scoreWinPercent } from '@/engine';
import type { Score } from '@/engine';
import type { PositionEval } from './types';

/**
 * How the game ended when it is over at this position: checkmate, stalemate, or too few
 * pieces left for a checkmate. null when it can go on. (A draw by repetition or by the
 * fifty-move rule does not show in a position.) This is what `EvalBar` takes as `result`.
 */
export function outcomeAt(fen: string): 'white' | 'black' | 'draw' | null {
  const { turn, isCheckmate, isStalemate, isInsufficientMaterial } = positionStatus(fen);
  if (isCheckmate) return turn === 'w' ? 'black' : 'white';
  return isStalemate || isInsufficientMaterial ? 'draw' : null;
}

/** The engine's score from White's side, for the evaluation bar. null where the game is over. */
export function scoreAt(evaluation: PositionEval): Score | null {
  return evaluation.lines[0]?.score ?? null;
}

/**
 * White's chance of winning, 0 to 100: the height of the evaluation graph at this position.
 * Throws for a position that is still in play and has no line: it was never evaluated.
 */
export function whiteWinAt(evaluation: PositionEval): number {
  const score = scoreAt(evaluation);
  if (score) return scoreWinPercent(score);
  const outcome = outcomeAt(evaluation.fen);
  if (!outcome) throw new Error(`no evaluation for ${evaluation.fen}`);
  return { white: 100, black: 0, draw: 50 }[outcome];
}
