// Turns engine scores into what the site shows and measures:
// a side-independent score, a chance of winning, the accuracy of a move, and text.
import type { Score } from './uci';

/** The engine scores a position for the side to move; this gives the same score for White. */
export function toWhite(score: Score, turn: 'w' | 'b'): Score {
  // `0 - x` rather than `-x`: an equal score must stay 0, not become -0.
  return turn === 'w' ? score : { type: score.type, value: 0 - score.value };
}

/**
 * White's chance of winning, 0 to 100, for a score in centipawns from White's side.
 * The curve is the one Lichess publishes; scores beyond ten pawns count as ten pawns.
 */
export function winPercent(cp: number): number {
  const clamped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

/**
 * White's chance of winning for any score from White's side: a forced mate is 100 for White
 * and 0 for Black. "Mate in 0" (the side to move is already mated) does not say which side
 * that is, so it gives 50; the engine never reports a line with it.
 */
export function scoreWinPercent(whiteScore: Score): number {
  if (whiteScore.type === 'cp') return winPercent(whiteScore.value);
  if (whiteScore.value === 0) return 50;
  return whiteScore.value > 0 ? 100 : 0;
}

/**
 * How good a move was, 0 to 100, from the mover's chance of winning before and after it.
 * A move that loses nothing is 100; the published Lichess curve gives the rest.
 */
export function moveAccuracy(winBefore: number, winAfter: number): number {
  const loss = winBefore - winAfter;
  if (loss <= 0) return 100;
  const accuracy = 103.1668100711649 * Math.exp(-0.04354415386753951 * loss) - 3.166924740191411;
  return Math.max(0, Math.min(100, accuracy));
}

/** A score from White's side as text: `+1.3`, `-0.4`, `0.0`, `M3`, `-M2`. */
export function formatScore(whiteScore: Score): string {
  const { type, value } = whiteScore;
  if (type === 'mate') return `${value < 0 ? '-' : ''}M${Math.abs(value)}`;
  // Whole tenths of a pawn, half rounding away from zero, so that both sides round alike.
  const tenths = Math.round(Math.abs(value) / 10);
  const sign = tenths === 0 ? '' : value < 0 ? '-' : '+';
  return `${sign}${Math.floor(tenths / 10)}.${tenths % 10}`;
}
