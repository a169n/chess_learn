// What Tai says at a mistake of the learner's own, where it is something else than at any other
// puzzle; null where it is not. Until there is an answer nothing is said of what was played in its
// place: that would rule out a move.
import { type PieceSymbol, applyMove, turnOf } from '@/chess';
import type { Dict } from '@/i18n';
import { nextDay, todayOf } from '@/mistakes/plan';
import type { Progress } from '@/mistakes/progress';
import { type Mistake, type MistakeGoal, daysUntil, isLearnt } from '@/storage';
import { levelReached } from '../level';
import { type SolverState, positionOf } from '../solver';
import type { StatusText } from '../statusText';
import type { TrainerState } from '../trainer';
import type { Reply } from './useReply';

type Words = Dict['mistakes'];

/**
 * Why there is nothing on the board. `day`: more waits, and today had enough. `learnt`: every mistake
 * is corrected. `nothing`: there is none left, and none was.
 */
export type Rest = 'day' | 'game' | 'later' | 'learnt' | 'nothing';

export function restOf({ game }: TrainerState, rows: Mistake[], now: number): Rest {
  if (game !== null) return 'game';
  if (todayOf(rows, now).waiting > 0) return 'day';
  if (nextDay(rows, now) !== null) return 'later';
  return rows.some((row) => !row.away && isLearnt(row)) ? 'learnt' : 'nothing';
}

const inDays = (day: number, now: number) => daysUntil(day, now);

/** Some number that belongs to a puzzle and stays the same. */
const numberOf = (id: string) => [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);

/** One of several ways to say the same: always the same one at one puzzle. */
const oneOf = <T>(ways: readonly T[], id: string): T => ways[numberOf(id) % ways.length];

/** The opponent has just put the piece where the solution takes it. */
function wasJustGiven({ solution }: SolverState, piece: PieceSymbol): boolean {
  const [before, first] = solution;
  return !before.captured && first.to === before.to && first.captured === piece;
}

function taskText(solver: SolverState, goal: MistakeGoal, t: Words['task']['find']): string {
  const { id } = solver.puzzle;
  switch (goal.kind) {
    case 'mate':
      return t.mate(goal.moves);
    case 'win':
      return oneOf(wasJustGiven(solver, goal.piece) ? [t.given, ...t.win] : t.win, id)(goal.piece);
    case 'retake':
      return oneOf(t.retake, id)(goal.piece);
    case 'save':
      return (goal.many ? t.saveMany : oneOf(t.save, id))(goal.piece, goal.square);
    case 'stop-mate':
      return t.stopMate;
    default:
      return t[goal.kind];
  }
}

/** The search for more mistakes runs, or something is left of it. */
export const isUnfinished = ({ at, request }: Progress): boolean =>
  at === 'running' || ((at === 'stopped' || at === 'failed') && request !== null);

export const searchText = ({ at, request, done, of }: Progress, t: Words['collect']): string =>
  at === 'running' ? t.line(done + 1, of) : t.lineLeft(request?.count ?? 0);

export interface Telling {
  t: Pick<Dict, 'mistakes' | 'puzzles'>;
  rows: Mistake[];
  now: number;
  /** A move as the reader wants to read it. */
  say: (san: string) => string;
  /** The answer to the wrong move that stands on the board, once it is known. */
  reply: Reply | null;
  /** The learner looks at an earlier position. */
  isBack: boolean;
}

/** Why the wrong move was wrong. */
function answerText({ move, why }: Reply, id: string, t: Words['answer'], say: Telling['say']) {
  const reply = say(move.san);
  switch (why.kind) {
    case 'takes':
    case 'leaves':
    case 'stays':
      return oneOf(t[why.kind], id)(why.piece, reply);
    case 'loses':
      return t.loses(why.piece, reply);
    case 'after-trade':
      return t.afterTrade(say(why.move.san));
    case 'quiet':
      return why.isWin ? t.nothingWon(reply) : t.quiet(reply);
    case 'mate-soon':
      return t.mateSoon(reply);
    case 'no-mate':
      return t.noMate(reply);
    default:
      return t[why.kind](reply);
  }
}

/** What was played there in the game. */
function gameText(solver: SolverState, t: Words, say: Telling['say']): string {
  const { own } = solver.puzzle;
  if (!own?.played) return '';
  if (own.ask === 'punish') {
    if (own.played === solver.moves[1]?.uci) return t.opponent.saw;
    if (own.right.includes(own.played)) {
      const other = applyMove(solver.solution[0].fen, own.played);
      return other ? t.opponent.other(say(other.san)) : '';
    }
    return own.near.includes(own.played) ? '' : t.opponent.missed;
  }
  const played = applyMove(solver.solution[0].fen, own.played);
  if (!played) return '';
  return oneOf(t.inGame, own.id)(say(played.san));
}

function comesText({ noted, solver }: TrainerState, { t, rows, now }: Telling): string {
  const row = rows.find(({ id }) => id === solver?.puzzle.id) ?? noted?.row;
  if (!row || row.away) return '';
  if (isLearnt(row)) return t.mistakes.learnt;
  // It may have become due meanwhile, at midnight say.
  return row.dueAt === null || row.dueAt <= now ? '' : t.mistakes.comes(inDays(row.dueAt, now));
}

const joined = (...parts: string[]) => parts.filter(Boolean).join(' ');

export function mistakeText(state: TrainerState, telling: Telling): StatusText | null {
  const { status, source, solver } = state;
  if (source !== 'mistakes') return null;
  const { t, rows, now, say, reply, isBack } = telling;
  const words = t.mistakes;
  if (status === 'empty') {
    const plain = { sign: 'none', tone: 'plain' } as const;
    const rest = restOf(state, rows, now);
    if (rest === 'day') return { ...plain, title: words.rest.day, text: words.rest.dayText };
    const own = state.game && rows.filter((row) => row.games.some(([id]) => id === state.game));
    const day = nextDay(own || rows, now);
    const days = day === null ? null : inDays(day, now);
    if (rest === 'game') {
      return { ...plain, title: words.rest.game, text: words.rest.gameText(days) };
    }
    if (days !== null) {
      return { ...plain, title: words.rest.later, text: words.rest.laterText(days) };
    }
    return rest === 'learnt'
      ? { sign: 'right', tone: 'right', title: words.rest.learnt, text: words.rest.learntText }
      : { ...plain, title: words.rest.nothing, text: words.rest.nothingText };
  }
  const own = solver?.puzzle.own;
  if (!solver || !own || isBack) return null;

  const turn = turnOf(positionOf(solver));
  const toMove = { sign: turn, title: t.puzzles.status.toMove[turn], tone: 'plain' } as const;
  switch (solver.phase) {
    case 'intro':
      return own.ask === 'punish' ? { ...toMove, text: words.yourMove } : null;
    case 'near':
    case 'solving': {
      const good = solver.phase === 'near' ? solver.wrongMove : solver.nearMove;
      if (good) {
        const text = words.nearText(say(good.san));
        // It is still the same side's turn, whatever stands on the board for a moment.
        return { ...toMove, sign: good.color, title: words.near, text };
      }
      if (solver.hintSquare || solver.moves.length > 1) return null;
      if (own.ask === 'find')
        return { ...toMove, text: taskText(solver, own.goal, words.task.find) };
      const played = say(solver.solution[0].san);
      const { punish, punishMate } = words.task;
      const task = own.goal.kind === 'mate' ? punishMate : oneOf(punish, own.id);
      return { ...toMove, text: task(played) };
    }
    case 'wrong': {
      const isFirst = solver.moves.length === 1;
      const isOld = isFirst && own.ask === 'find' && solver.wrongMove?.uci === own.played;
      return {
        ...{ sign: 'wrong', tone: 'wrong' },
        title: isOld ? words.asInGame : t.puzzles.status.wrong,
        text: reply ? answerText(reply, own.id, words.answer, say) : words.wrongText,
      };
    }
    case 'solved': {
      // A new level is the first thing to be said; it is the same as anywhere.
      if (levelReached(state) !== null) return null;
      const comes = comesText(state, telling);
      if (solver.isPractice) {
        return {
          ...{ sign: 'right', title: t.puzzles.status.solvedLate, tone: 'plain' },
          text: comes,
        };
      }
      const text = joined(gameText(solver, words, say), comes);
      return { sign: 'right', title: words.solved, text, tone: 'right' };
    }
    case 'shown':
      return {
        ...{ sign: 'solution', title: t.puzzles.status.shown, tone: 'plain' },
        text: joined(comesText(state, telling), words.again),
      };
    default:
      return null;
  }
}
