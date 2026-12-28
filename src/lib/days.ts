// The puzzle of the day: which day it is, which puzzle of the list belongs to it, and the trail of the
// days on which it was solved. Nothing here knows of a page or of the storage.
//
// A day is a number, that of the date on the learner's own calendar, counted from 1 January 1970:
// only dates are compared, never hours. So a clock that goes forward in spring, a flight and a
// clock that was wrong for a while lose nobody a day that they had.
import { withBase } from './paths';

const A_DAY = 86_400_000;

/** Monday, 28 December 2026: the first day of the list in public/data/day/. */
export const FIRST_DAY = 20815;
/** So many days has the list (156 weeks); then it begins again. */
export const LIST_DAYS = 1092;
export const DAYS_A_FILE = 28;

/** The date at this moment, where the learner is. */
export function dayOf(time: number): number {
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / A_DAY;
}

/** '2026-12-28': as it stands in an address and in the storage. */
export const dateOf = (day: number): string => new Date(day * A_DAY).toISOString().slice(0, 10);

/** The day of such a date; null when the text is no date that there is. */
export function dayFrom(text: string | null): number | null {
  if (!text || !/^\d{4}-\d\d-\d\d$/.test(text)) return null;
  const day = Date.parse(text) / A_DAY;
  return Number.isInteger(day) && dateOf(day) === text ? day : null;
}

/** The day as a date of the learner's own clock, at noon: to be written, and for its weekday. */
export function localDate(day: number): Date {
  const date = new Date(day * A_DAY);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12);
}

/** Which day of the week it is, from 0 for Monday: 1 January 1970 was a Thursday. */
export const weekdayOf = (day: number): number => (((day + 3) % 7) + 7) % 7;

/** The date is this far ahead on the islands where a day begins first. */
const EARLIEST_ZONE = 14 * 3_600_000;

/**
 * Whether a link may open this day: one that has begun somewhere on earth, so that a friend in
 * another part of the world can open it too.
 */
export const isAskable = (day: number, now: number): boolean =>
  day >= FIRST_DAY && day <= Math.floor((now + EARLIEST_ZONE) / A_DAY);

export const placeInList = (day: number): number =>
  (((day - FIRST_DAY) % LIST_DAYS) + LIST_DAYS) % LIST_DAYS;

export interface Trail {
  /** How many days it has; 0 when there is none, or when the last one is over. */
  days: number;
  /** The longest there has been. */
  best: number;
  /** Yesterday was the day of rest, and the trail has gone on over it. */
  rested: boolean;
}

/**
 * The trail of the days on which the puzzle of that day was solved. Each week, from Monday to Sunday
 * as the calendar draws it, has one day of rest: a missed day that adds nothing and breaks nothing.
 * With a second one in the same week the trail is over. Today is not missed before it is over.
 *
 * Days after tomorrow are from a clock that was ahead: they wait until they come.
 *
 * It uses nothing from outside of itself: the home page has its text in a script that runs before
 * anything is painted (src/features/home/today.ts).
 */
export function trailOf(solved: readonly number[], today: number): Trail {
  const NEVER = -1e9;
  // 1 January 1970 was a Thursday.
  const weekOf = (day: number) => Math.floor((day + 3) / 7);
  let [days, best, first, last, restWeek] = [0, 0, 0, NEVER, NEVER];
  /** Whether the trail goes on from its last day to this one. */
  const reaches = (day: number): boolean => {
    if (day - last > 4) return false;
    for (let missed = last + 1; missed < day; missed++) {
      if (missed === today) continue;
      if (weekOf(missed) === restWeek) return false;
      restWeek = weekOf(missed);
    }
    return true;
  };
  for (const day of [...solved].sort((a, b) => a - b)) {
    if (day > today + 1) break;
    if (reaches(day)) days += 1;
    else [days, first, restWeek] = [1, day, NEVER];
    best = Math.max(best, days);
    last = day;
  }
  if (!reaches(today)) days = 0;
  return { days, best, rested: days > 0 && first < today - 1 && !solved.includes(today - 1) };
}

/** What is found on the way, and on which day: pictures in public/way/. */
const FOUND = { print: 1, bridle: 3, shoe: 7, saddle: 30, yurt: 100 } as const;
export type Thing = keyof typeof FOUND;
export const THINGS = Object.keys(FOUND) as Thing[];

export const daysTo = (thing: Thing): number => FOUND[thing];

/** The thing that is found when the trail has so many days. */
export const thingAt = (days: number): Thing | null =>
  THINGS.find((thing) => FOUND[thing] === days) ?? null;

export const thingImage = (thing: Thing): string => withBase(`way/${thing}.svg`);
