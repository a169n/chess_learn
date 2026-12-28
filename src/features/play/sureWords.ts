// The words of "Are you sure?" for a danger, from src/i18n/sureSpeech.ts. Where there are several for
// one thing they take turns: `turn` is how many questions of this kind there were before.
import type { SureSpeech } from '@/i18n/sureSpeech';
import type { Color } from '@/chess';
import type { Danger, Loss } from '@/review/dangers';

const inTurn = <T>(ways: readonly T[], turn: number): T => ways[turn % ways.length];

/** The ways to ask. They name the kind of danger, not the piece and not the square. */
export function waysToAsk(
  { ask }: SureSpeech,
  { kind, isMoved, isCheck, loss }: Danger,
): readonly string[] {
  if (kind === 'piece') {
    if (isMoved || loss === null || loss === 'little') return ask.moved;
    return [ask.another[0], ask.defence[loss], ask.another[1]];
  }
  // The check is spoken of only where there is one.
  if (kind === 'mate' && isCheck) return [ask.mate[0], ask.mateByCheck, ...ask.mate.slice(1)];
  return ask[kind];
}

/** What the computer would do, when the learner wants to know. */
export function whyNot({ why }: SureSpeech, danger: Danger, own: Color, turn: number): string {
  const { kind, piece, by, square, loss, took, other, isCheck, mateIn } = danger;
  switch (kind) {
    case 'mate':
      return mateIn === 1 ? why.mateNext : why.mateLater;
    case 'queening':
    case 'stalemate':
      return why[kind];
    case 'fork':
      if (isCheck) return why.forkByCheck(own, piece);
      return other && other !== piece ? why.fork(own, piece, other) : why.forkOfTwo;
    case 'piece': {
      const loses = { by: by ?? 'p', piece, own, square: square ?? '', took: took ?? 'p' };
      return inTurn(why.piece[loss ?? 'free'], turn)(loses);
    }
  }
}

/** What to look for when the move has been taken back. */
export function adviceAfter(
  { after }: SureSpeech,
  { kind, loss }: { kind: Danger['kind']; loss: Loss | null },
  turn: number,
): string {
  return kind === 'piece' ? inTurn(after.piece[loss ?? 'free'], turn) : after[kind];
}
