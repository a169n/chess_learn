// The words of "Are you sure?" for a danger, from the dictionary (src/i18n/*/sure.ts).
import type { Dict } from '@/i18n';
import type { Color } from '@/chess';
import type { Danger } from '@/review/dangers';

/** The ways to ask. They name the kind of danger, not the piece and not the square. */
export function waysToAsk({ sure: { ask } }: Dict, { kind, isMoved, isCheck }: Danger): string[] {
  if (kind === 'piece') return isMoved ? ask.moved : ask.another;
  // The check is spoken of only where there is one.
  if (kind === 'mate' && isCheck) return [ask.mate[0], ask.mateByCheck, ...ask.mate.slice(1)];
  return ask[kind];
}

/** What the computer would do, when the learner wants to know. */
export function whyNot({ sure: { why } }: Dict, danger: Danger, own: Color): string {
  const { kind, piece, by, loss, took, mateIn } = danger;
  switch (kind) {
    case 'mate':
      return mateIn === 1 ? why.mateNext : why.mateLater;
    case 'queening':
    case 'stalemate':
      return why[kind];
    case 'fork':
      return why.fork({ by: by ?? 'p', piece, own });
    case 'piece': {
      const loses = { by: by ?? 'p', piece, own };
      return loss === 'little' ? why.little(loses, took ?? 'p') : why[loss ?? 'free'](loses);
    }
  }
}
