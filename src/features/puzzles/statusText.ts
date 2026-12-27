// What the panel says at each moment: a sign, a heading and a sentence.
import { type Color, turnOf } from '@/chess';
import type { Dict } from '@/i18n';
import { isOver, positionOf } from './solver';
import type { TrainerState } from './trainer';

export interface StatusText {
  /** The king of the side to move, or a picture for what has happened. */
  sign: Color | 'loading' | 'right' | 'wrong' | 'solution' | 'none';
  title: string;
  /** May be empty. */
  text: string;
  tone: 'plain' | 'right' | 'wrong';
}

export function statusText(
  { status, solver }: TrainerState,
  t: Dict['puzzles']['status'],
): StatusText {
  if (status === 'failed') {
    return { sign: 'wrong', title: t.unavailable, text: t.unavailableText, tone: 'wrong' };
  }
  if (status === 'empty') {
    return { sign: 'none', title: t.usedUp, text: t.usedUpText, tone: 'plain' };
  }
  if (!solver) return { sign: 'loading', title: t.loading, text: '', tone: 'plain' };

  const turn = turnOf(positionOf(solver));
  const toMove = { sign: turn, title: t.toMove[turn], tone: 'plain' } as const;
  switch (solver.phase) {
    case 'intro':
      return { ...toMove, text: t.watch };
    case 'solving':
      if (solver.hintSquare) return { ...toMove, text: t.hint(solver.hintSquare) };
      if (solver.isPractice) return { ...toMove, text: t.practice };
      return { ...toMove, text: solver.moves.length > 1 ? t.goOn : t.find };
    case 'replying':
      return { sign: 'right', title: t.right, text: t.reply, tone: 'right' };
    case 'wrong':
      return { sign: 'wrong', title: t.wrong, text: t.wrongText, tone: 'wrong' };
    case 'solved':
      if (solver.isPractice) {
        return { sign: 'right', title: t.solvedLate, text: t.solvedLateText, tone: 'plain' };
      }
      return {
        sign: 'right',
        title: t.solved,
        text: solver.result?.hinted ? t.solvedWithHint : t.solvedText,
        tone: 'right',
      };
    case 'showing':
      return { sign: 'solution', title: t.showing, text: t.showingText, tone: 'plain' };
    case 'shown':
      return { sign: 'solution', title: t.shown, text: t.shownText, tone: 'plain' };
  }
}

/**
 * By how much the rating has moved, for as long as the try that moved it is on the board at
 * its end or at its wrong move. null otherwise: in a practice try the same number would say
 * that the rating has moved once more.
 */
export function earnedChange({ status, solver, change }: TrainerState): number | null {
  if (!solver || solver.isPractice) return null;
  if (status !== 'ready' && status !== 'loading') return null;
  return solver.phase === 'wrong' || isOver(solver) ? change : null;
}
