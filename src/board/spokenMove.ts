import type { MoveResult } from '@/chess';
import type { Dict } from '@/i18n';
import type { PieceCode } from './pieces';

/** What is needed of a move to say it. */
export type SpokenMove = Pick<MoveResult, 'san' | 'from' | 'to' | 'piece' | 'color'>;

/**
 * A move as a screen reader says it: 'Black knight from b8 to c6, check'. For a move that
 * the page makes and not the learner: who cannot see it has to be told.
 */
export function spokenMove({ san, from, to, piece, color }: SpokenMove, t: Dict): string {
  const words = t.board.spoken;
  const code = `${color}${piece.toUpperCase()}` as PieceCode;
  const became = /=([QRBN])/.exec(san)?.[1].toLowerCase() as 'q' | 'r' | 'b' | 'n' | undefined;
  const parts = [
    san.startsWith('O-O')
      ? words.castles[san.startsWith('O-O-O') ? 'long' : 'short'](color)
      : words.moves(t.board.pieces[code], from, to, san.includes('x')),
    became && words.becomes(t.board.promotion[became].toLowerCase()),
    san.endsWith('#') ? words.mate : san.endsWith('+') && words.check,
  ];
  return `${parts.filter(Boolean).join(', ')}.`;
}
