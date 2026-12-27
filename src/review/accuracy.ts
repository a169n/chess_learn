// The accuracy of a whole game, from White's chance of winning at each of its positions.
import type { Color } from '@/chess';
import { moveAccuracy } from '@/engine';

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

function standardDeviation(values: number[]): number {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
}

/**
 * The accuracy of both sides, 0 to 100, by the method Lichess publishes: the mean of
 *  - the mean of the side's move accuracies, in which a move counts for more the more the
 *    evaluation swings around it, and
 *  - their harmonic mean, which a few bad moves pull down.
 *
 * `whiteWins` is White's chance of winning at the first position and after each move;
 * `first` is the side that made the first move. A side that made no move has 100.
 */
export function gameAccuracy(whiteWins: number[], first: Color): { w: number; b: number } {
  const plies = whiteWins.length - 1;
  const size = clamp(Math.floor(plies / 10), 2, 8);
  const moves: Record<Color, { accuracy: number; weight: number }[]> = { w: [], b: [] };
  for (let i = 0; i < plies; i++) {
    const color = (i % 2 === 0) === (first === 'w') ? 'w' : 'b';
    const [before, after] = [whiteWins[i], whiteWins[i + 1]];
    // The window ends with the position after the move. The first moves share the first one.
    const start = Math.max(0, i + 2 - size);
    const window = whiteWins.slice(start, start + size);
    moves[color].push({
      accuracy:
        color === 'w' ? moveAccuracy(before, after) : moveAccuracy(100 - before, 100 - after),
      weight: clamp(standardDeviation(window), 0.5, 12),
    });
  }

  const accuracyOf = (side: { accuracy: number; weight: number }[]) => {
    if (side.length === 0) return 100;
    const weights = side.reduce((sum, { weight }) => sum + weight, 0);
    const weighted = side.reduce((sum, { accuracy, weight }) => sum + accuracy * weight, 0);
    // An accuracy below 1 counts as 1 here: the harmonic mean of anything with 0 is 0.
    const inverse = side.reduce((sum, { accuracy }) => sum + 1 / Math.max(1, accuracy), 0);
    return (weighted / weights + side.length / inverse) / 2;
  };
  return { w: accuracyOf(moves.w), b: accuracyOf(moves.b) };
}
