// What the address of the page says: `?theme=fork` for the puzzles of one theme, `?theme=mistakes`
// for those from the learner's own games, with `&game=<id>` for one game; `#themes` while the list
// of themes is open, and `#collect` while games are looked through for mistakes. So "Back" closes
// the list, a reload keeps the theme, and a lesson can link to the puzzles that go with it.
//
// The puzzle of the day has a page of its own, so that its title and its picture stand beside a link
// to it: `?date=2027-01-05` for an earlier day, `#days` while the calendar is open.
import type { Lang } from '@/i18n/config';
import { dayFrom, isAskable } from '@/lib/days';
import { localePath } from '@/lib/paths';
import { type PuzzleSource, isPuzzleSource } from './puzzleData';

export interface PuzzlesAddress {
  source: PuzzleSource;
  /** The id of the game whose mistakes are to be solved. */
  game: string | null;
  /** The list of themes is open. */
  picking: boolean;
  /** The learner's games are looked through. */
  collecting: boolean;
}

const PICKER = '#themes';
const COLLECT = '#collect';

export function readAddress({ search, hash }: { search: string; hash: string }): PuzzlesAddress {
  const query = new URLSearchParams(search);
  const theme = query.get('theme');
  const source = isPuzzleSource(theme) && theme !== 'day' ? theme : 'mixed';
  const isOwn = source === 'mistakes';
  return {
    source,
    game: isOwn ? query.get('game') || null : null,
    picking: hash === PICKER,
    collecting: isOwn && hash === COLLECT,
  };
}

export function puzzlesUrl(
  lang: Lang,
  source: PuzzleSource,
  picking = false,
  game: string | null = null,
): string {
  const one = game === null ? '' : `&game=${encodeURIComponent(game)}`;
  const query = source === 'mixed' ? '' : `?theme=${source}${one}`;
  return `${localePath(lang, 'puzzles')}${query}${picking ? PICKER : ''}`;
}

/** Where games are looked through for the learner's mistakes. */
export const collectUrl = (lang: Lang): string => puzzlesUrl(lang, 'mistakes') + COLLECT;

const CALENDAR = '#days';

export interface DayAddress {
  /** null for today, and where the date is none that can be asked for (`isAskable`). */
  day: number | null;
  /** The address names a date that cannot be asked for. */
  isWrong: boolean;
  /** The calendar is open. */
  isCalendar: boolean;
}

export function readDayAddress(
  { search, hash }: { search: string; hash: string },
  now: number,
): DayAddress {
  const date = new URLSearchParams(search).get('date');
  const day = dayFrom(date);
  const isGood = day !== null && isAskable(day, now);
  return {
    day: isGood ? day : null,
    isWrong: date !== null && !isGood,
    isCalendar: hash === CALENDAR,
  };
}

/**
 * `date`: '2027-01-05', or null for today. Within the page today's is always written as null: an address
 * with a date in it would still open that day tomorrow, in a tab that has stayed open. Only a link that
 * goes to somebody else names today's date.
 */
export function dayUrl(lang: Lang, date: string | null = null, isCalendar = false): string {
  const query = date === null ? '' : `?date=${date}`;
  return `${localePath(lang, 'puzzles/day')}${query}${isCalendar ? CALENDAR : ''}`;
}
