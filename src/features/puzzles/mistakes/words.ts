// What Tai says at a mistake of the learner's own, where it is something else than at any other
// puzzle; null where it is not. Until there is an answer nothing is said of what was played in its
// place: that would rule out a move.
import { type MoveResult, applyMove, turnOf } from '@/chess';
import type { Dict } from '@/i18n';
import { nextDay, todayOf } from '@/mistakes/plan';
import { type Mistake, type MistakeGoal, daysUntil, isLearnt } from '@/storage';
import { levelReached } from '../level';
import { type SolverState, positionOf } from '../solver';
import type { StatusText } from '../statusText';
import type { TrainerState } from '../trainer';

type Words = Dict['mistakes'];

/** Why there is nothing on the board. `day`: more waits, and today had enough. */
export type Rest = 'day' | 'game' | 'later' | 'learnt';

export function restOf({ game }: TrainerState, rows: Mistake[], now: number): Rest {
  if (game !== null) return 'game';
  if (todayOf(rows, now).waiting > 0) return 'day';
  return nextDay(rows, now) === null ? 'learnt' : 'later';
}

const inDays = (day: number, now: number) => daysUntil(day, now);

function taskText(goal: MistakeGoal, t: Words['task']['find']): string {
  switch (goal.kind) {
    case 'mate':
      return t.mate(goal.moves);
    case 'win':
      return t.win(goal.piece);
    case 'save':
      return (goal.many ? t.saveMany : t.save)(goal.piece, goal.square);
    case 'stop-mate':
      return t.stopMate;
    default:
      return t[goal.kind];
  }
}

export interface Telling {
  t: Pick<Dict, 'mistakes' | 'puzzles'>;
  rows: Mistake[];
  now: number;
  /** A move as the reader wants to read it. */
  say: (san: string) => string;
  /** The answer to the wrong move that stands on the board, once it is known. */
  reply: MoveResult | null;
  /** The learner looks at an earlier position. */
  isBack: boolean;
}

function answerText(reply: MoveResult, t: Words['answer'], say: Telling['say']): string {
  const move = say(reply.san);
  if (reply.isCheckmate) return t.mate(move);
  if (reply.captured) return t.takes(reply.captured, move);
  return reply.isCheck ? t.check(move) : t.quiet(move);
}

/** Some number that belongs to a puzzle and stays the same. */
const numberOf = (id: string) => [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);

/** What was played there in the game. */
function gameText(solver: SolverState, t: Words, say: Telling['say']): string {
  const { own } = solver.puzzle;
  if (!own?.played) return '';
  if (own.ask === 'punish') {
    if (own.right.includes(own.played)) return t.opponent.saw;
    return own.near.includes(own.played) ? '' : t.opponent.missed;
  }
  const played = applyMove(solver.solution[0].fen, own.played);
  if (!played) return '';
  return t.inGame[numberOf(own.id) % t.inGame.length](say(played.san));
}

function comesText({ noted, solver }: TrainerState, { t, rows, now }: Telling): string {
  const row = noted?.row ?? rows.find(({ id }) => id === solver?.puzzle.id);
  if (!row) return '';
  if (isLearnt(row)) return t.mistakes.learnt;
  return row.dueAt === null ? '' : t.mistakes.comes(inDays(row.dueAt, now));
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
    return days === null
      ? { ...plain, title: words.rest.learnt, text: words.rest.learntText }
      : { ...plain, title: words.rest.later, text: words.rest.laterText(days) };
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
      if (own.ask === 'find') return { ...toMove, text: taskText(own.goal, words.task.find) };
      const played = say(solver.solution[0].san);
      const task = own.goal.kind === 'mate' ? words.task.punishMate : words.task.punish;
      return { ...toMove, text: task(played) };
    }
    case 'wrong': {
      const isFirst = solver.moves.length === 1;
      const isOld = isFirst && own.ask === 'find' && solver.wrongMove?.uci === own.played;
      return {
        ...{ sign: 'wrong', tone: 'wrong' },
        title: isOld ? words.asInGame : t.puzzles.status.wrong,
        text: reply ? answerText(reply, words.answer, say) : words.wrongText,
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
