import type { Square } from '@/chess';

const STEPS: Record<string, readonly [right: number, up: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/**
 * The square an arrow key leads to, as the board is seen; the same square at the edge of
 * the board, and null for a key that is no arrow key.
 */
export function nextSquare(
  square: Square,
  key: string,
  orientation: 'white' | 'black',
): Square | null {
  const step = STEPS[key];
  if (!step) return null;
  const turn = orientation === 'white' ? 1 : -1;
  const file = square.charCodeAt(0) - 97 + turn * step[0];
  const rank = Number(square[1]) + turn * step[1];
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return square;
  return `${String.fromCharCode(97 + file)}${rank}`;
}
