import type { ArrowTone, BoardArrow, SquareTone } from '@/board';
import { pieceAt, type Square } from '@/chess';
import type { Drawn } from '@/content/openings/schema';

/**
 * The arrows of a text. Each has the colour of its side: blue for what the learner's pieces do,
 * red for what the opponent's do. One that goes on from where another ends belongs to the same piece.
 */
export function arrowsOf(
  { arrows = [] }: Pick<Drawn, 'arrows'>,
  fen: string,
  side: 'white' | 'black',
): BoardArrow[] {
  const tones = new Map<Square, ArrowTone>();
  return arrows.map(([from, to]) => {
    const piece = pieceAt(fen, from);
    const own: ArrowTone = piece?.color === side[0] ? 'info' : 'threat';
    const tone = piece ? own : (tones.get(from) ?? 'info');
    tones.set(to, tone);
    return { from, to, tone };
  });
}

export function tonesOf({
  squares = [],
}: Pick<Drawn, 'squares'>): Partial<Record<Square, SquareTone>> {
  return Object.fromEntries(squares.map((square) => [square, 'hint']));
}
