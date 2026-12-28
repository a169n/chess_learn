// What Tai says about the puzzle of the day where that is something else than at any other puzzle:
// above all once it is solved, where the trail of the days is told. The words are in `day` of the
// dictionaries, how long the trail is in src/lib/days.ts.
import type { Dict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { dayText as dateText } from '@/i18n/format';
import { type Thing, dayFrom, localDate, thingAt, trailOf } from '@/lib/days';
import { rankAtLevel } from '@/lib/ranks';
import type { DayBook } from '@/storage';
import { goalOf } from '../goal';
import { levelReached } from '../level';
import { type SolverState, learnerColor } from '../solver';
import { type StatusText, taskText } from '../statusText';
import type { TrainerState } from '../trainer';

/** The days that count for the trail: those on which the puzzle was solved on its day. */
export const trailDays = (days: DayBook): number[] =>
  Object.entries(days).flatMap(([date, how]) => (how === 'l' ? [] : [dayFrom(date)!]));

/** What was found with the puzzle of this date; null for nothing. A thing is found once. */
export function foundOn(date: string, days: DayBook): Thing | null {
  const day = dayFrom(date)!;
  const until = trailDays(days).filter((each) => each <= day);
  if (!until.includes(day)) return null;
  const { days: length } = trailOf(until, day);
  const before = trailOf(
    until.filter((each) => each < day),
    day,
  );
  return before.best < length ? thingAt(length) : null;
}

export interface DayWords {
  t: Pick<Dict, 'day' | 'puzzles'>;
  lang: Lang;
  days: DayBook;
  /** The day of the learner's calendar. */
  today: number;
  /** The learner looks at an earlier position. */
  isBack?: boolean;
}

/** The text below "Solved!". */
function trailText(date: string, { t, lang, days, today }: DayWords): string {
  const words = t.day.status;
  const day = dayFrom(date)!;
  const counted = trailDays(days);
  // Of a puzzle that does not count for the trail, or that others have come after, only that it is done.
  if (days[date] === 'l' || counted.some((each) => each > day)) {
    return words.print(dateText(localDate(day), lang));
  }
  const { days: length, best, rested } = trailOf(counted, Math.max(day, today));
  if (length === 0) return words.print(dateText(localDate(day), lang));
  if (today > day) return words.waits(length);
  if (length === 1) return words.again(best);
  if (rested) return words.rested(length);
  return words.more[day % words.more.length](length);
}

/** null where what is said at any other puzzle is right here as well. */
export function dayText(state: TrainerState, options: DayWords): StatusText | null {
  const { t, days } = options;
  const { status, source, solver, date } = state;
  if (source !== 'day' || !date) return null;
  const words = t.day.status;
  if (status === 'failed') {
    const text = t.puzzles.status.unavailableText;
    return { sign: 'wrong', title: words.unavailable, text, tone: 'wrong' };
  }
  if (!solver) return { sign: 'loading', title: words.loading, text: '', tone: 'plain' };

  const isSolved = date in days;
  if (solver.phase === 'shown' && !isSolved) {
    const { shown: title } = t.puzzles.status;
    return { sign: 'solution', title, text: words.shown, tone: 'plain' };
  }
  if (solver.phase === 'solving' && solver.isPractice && !isSolved) {
    // It is worth the whole day still: no word of practice.
    const isFirst = solver.moves.length === 1 && !solver.hintSquare;
    if (!isFirst || options.isBack) return null;
    const text = taskText({ ...solver, isPractice: false }, t.puzzles.status);
    const turn = learnerColor(solver.puzzle);
    return { sign: turn, title: t.puzzles.status.toMove[turn], text, tone: 'plain' };
  }
  if (solver.phase !== 'solved' || !isSolved) return null;

  const { solved, solvedLate } = t.puzzles.status;
  const title = days[date] === 'c' || solver.result?.solved ? solved : solvedLate;
  const end = { sign: 'right', title, tone: 'right' } as const;
  const level = levelReached(state);
  if (level !== null && rankAtLevel(level)) return null;
  const thing = options.today <= dayFrom(date)! ? foundOn(date, days) : null;
  if (thing) {
    const { name, found } = t.day.things[thing];
    const { days: length } = trailOf(trailDays(days), dayFrom(date)!);
    const called = { name, years: t.day.onTrail(length) };
    return { ...end, text: found(length), thing, called };
  }
  return level === null ? { ...end, text: trailText(date, options) } : null;
}

/** What goes to a friend with the address: what there is to do, never how. */
export function shareText(
  { puzzle, solution }: SolverState,
  { t, lang, date, isClean }: Pick<DayWords, 't' | 'lang'> & { date: string; isClean: boolean },
): string {
  const goal = goalOf(solution);
  return t.day.share.text({
    date: dateText(localDate(dayFrom(date)!), lang),
    turn: learnerColor(puzzle),
    mateIn: goal.kind === 'mate' ? goal.moves : null,
    isClean,
  });
}
