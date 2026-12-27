// What the coach says at each moment: a sign, a heading and a sentence; and how he looks.
import { type Color, turnOf } from '@/chess';
import type { Dict } from '@/i18n';
import { type Goal, goalOf } from './goal';
import { levelReached } from './level';
import { type SolverState, isOver, positionOf } from './solver';
import type { TrainerState } from './trainer';

export interface StatusText {
  /** The colour of the side to move, or a picture for what has happened. */
  sign: Color | 'loading' | 'right' | 'wrong' | 'solution' | 'none';
  title: string;
  /** May be empty. */
  text: string;
  tone: 'plain' | 'right' | 'wrong';
}

/** How the coach feels about it. */
export type Mood = 'thinking' | 'pleased' | 'sorry';

export function moodOf({ sign, tone }: StatusText): Mood {
  if (tone === 'wrong') return 'sorry';
  return sign === 'right' ? 'pleased' : 'thinking';
}

type Words = Dict['puzzles']['status'];

function goalText(goal: Goal, t: Words['goal']): string {
  switch (goal.kind) {
    case 'mate':
      return t.mate(goal.moves);
    case 'win':
      return t.win[goal.piece];
    default:
      return t[goal.kind];
  }
}

/** What there is to do, also in another try: then with a word on why it counts for nothing. */
function task({ solution, isPractice }: SolverState, t: Words): string {
  const text = goalText(goalOf(solution), t.goal);
  return isPractice ? `${text} ${t.practice}` : text;
}

/** `earlier`: the position on the board, while the learner looks at one before the present. */
export function statusText(
  state: TrainerState,
  t: Words,
  earlier: string | null = null,
): StatusText {
  const { status, solver } = state;
  if (status === 'failed') {
    return { sign: 'wrong', title: t.unavailable, text: t.unavailableText, tone: 'wrong' };
  }
  if (status === 'empty') {
    return { sign: 'none', title: t.usedUp, text: t.usedUpText, tone: 'plain' };
  }
  if (!solver) return { sign: 'loading', title: t.loading, text: '', tone: 'plain' };

  const turn = turnOf(earlier ?? positionOf(solver));
  const toMove = { sign: turn, title: t.toMove[turn], tone: 'plain' } as const;
  switch (solver.phase) {
    case 'intro':
      return { ...toMove, text: t.watch };
    case 'solving':
      if (earlier) return { ...toMove, text: t.lookingBack };
      if (solver.hintSquare) return { ...toMove, text: t.hint(solver.hintSquare) };
      if (solver.moves.length > 1) return { ...toMove, text: t.goOn };
      return { ...toMove, text: task(solver, t) };
    case 'replying':
      return { sign: 'right', title: t.right, text: t.reply, tone: 'right' };
    case 'wrong':
      return { sign: 'wrong', title: t.wrong, text: t.wrongText, tone: 'wrong' };
    case 'solved': {
      if (solver.isPractice) {
        return { sign: 'right', title: t.solvedLate, text: t.solvedLateText, tone: 'plain' };
      }
      const level = levelReached(state);
      const text = solver.result?.hinted ? t.solvedWithHint : t.solvedText;
      return {
        sign: 'right',
        title: t.solved,
        text: level === null ? text : t.levelReached(level),
        tone: 'right',
      };
    }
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
