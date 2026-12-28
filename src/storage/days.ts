// On which days the puzzle of the day was solved, and how. It is kept in localStorage, as the
// openings are and for the same reasons (openings.ts): the home page reads it before it is painted.
// It is part of a backup and of a reset.
//
// Nothing else is kept: the trail, the longest one and the things that were found are reckoned from it
// each time (`trailOf` in src/lib/days.ts). A year of days is about 6 kB, and none is ever dropped.
import { useSyncExternalStore } from 'react';
import { dayFrom } from '@/lib/days';
import { isObject } from './checks';

/**
 * `c`: at the first try and without a hint. `s`: on its day in any other way, also after a look at
 * the solution. `l`: later than its day: it does not count for the trail.
 */
export type DaySolved = 'c' | 's' | 'l';

/** By the date, '2026-12-28'. */
export type DayBook = Readonly<Record<string, DaySolved>>;

/** The home page has it in a script of its own (HeroBoard.astro). */
export const DAYS_KEY = 'cl.days.v1';

const isSolved = (value: unknown): value is DaySolved =>
  value === 'c' || value === 's' || value === 'l';

/**
 * The days out of what JSON has held; null when it has another shape. `isStrict`: a single entry that
 * makes no sense spoils it, as in a backup. Otherwise that one is left out.
 */
export function daysFrom(value: unknown, isStrict = false): DayBook | null {
  if (!isObject(value)) return null;
  const all = Object.entries(value);
  const good = all.filter(
    (entry): entry is [string, DaySolved] => dayFrom(entry[0]) !== null && isSolved(entry[1]),
  );
  return isStrict && good.length < all.length ? null : Object.fromEntries(good);
}

const NOTHING: DayBook = {};

function parse(text: string | null): DayBook {
  try {
    return daysFrom(JSON.parse(text ?? 'null')) ?? NOTHING;
  } catch {
    return NOTHING;
  }
}

// The text that was read last and what it says: a component that asks twice gets the same object.
let lastText: string | null = null;
let book = NOTHING;
/** Where the browser keeps nothing the days live as long as the page. */
let isKept = true;

export function dayBook(): DayBook {
  if (!isKept) return book;
  let text: string | null;
  try {
    text = localStorage.getItem(DAYS_KEY);
  } catch {
    isKept = false;
    return book;
  }
  if (text !== lastText) {
    lastText = text;
    book = parse(text);
  }
  return book;
}

/** Whether they outlive the page. Known once they have been read or written. */
export const areDaysKept = (): boolean => isKept;

const listeners = new Set<() => void>();

/** Puts these days in the place of all that are saved. */
export function replaceDays(next: DayBook): void {
  book = next;
  try {
    lastText = Object.keys(next).length > 0 ? JSON.stringify(next) : null;
    if (lastText === null) localStorage.removeItem(DAYS_KEY);
    else localStorage.setItem(DAYS_KEY, lastText);
    isKept = true;
  } catch {
    isKept = false;
  }
  for (const listener of listeners) listener();
}

/** The puzzle of this date is solved. What was there for it stays as it was. */
export function noteDay(date: string, how: DaySolved): void {
  const before = dayBook();
  if (!Object.hasOwn(before, date)) replaceDays({ ...before, [date]: how });
}

export function subscribeDays(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab, and this page when it comes back from the browser's memory.
  window.addEventListener('storage', listener);
  window.addEventListener('pageshow', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
    window.removeEventListener('pageshow', listener);
  };
}

/** The days as they are now. */
export function useDays(): DayBook {
  return useSyncExternalStore(subscribeDays, dayBook);
}
