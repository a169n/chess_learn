// What the learner has done of the openings: one row for each line of an opening. It is kept in
// localStorage, as the settings are: it is little, it is there before the page is painted, and
// the database keeps its version, so that a page of the site the browser still has from before
// goes on working. It is part of a backup and of a reset.
//
// A line that was played from memory comes back: after some days when it went without a mistake,
// each time later than before, and tomorrow when it did not.
import { useSyncExternalStore } from 'react';

export interface OpeningProgress {
  /** 'italian-game/main': the opening and the line. */
  id: string;
  /** The line has been gone through with its explanations. */
  seen: boolean;
  /** How often in a row it came back and went without a mistake or a hint. */
  clean: number;
  /** How often it was played from memory. */
  tries: number;
  /** The mistakes and hints of the last time; 0 when it was not played from memory yet. */
  slips: number;
  /** The first moment of the day on which it comes back; null when it was not played yet. */
  dueAt: number | null;
  updatedAt: number;
}

const KEY = 'cl.openings.v1';

/** The days until a line comes back, by how often in a row it was right. */
const DAYS = [1, 3, 7, 16, 35, 90];

export const lineKey = (opening: string, line: string): string => `${opening}/${line}`;

/** The first moment of the day that is `days` after that of `time`, by the learner's clock. */
export function dayAfter(time: number, days: number): number {
  const day = new Date(time);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + days).getTime();
}

export const isDue = (row: OpeningProgress | undefined, now: number): boolean =>
  row?.dueAt != null && row.dueAt <= now;

/** Whether the line is known: it went without a mistake the last time. */
export const isKnown = (row: OpeningProgress | undefined): boolean => (row?.clean ?? 0) > 0;

const nothing = (id: string): OpeningProgress => ({
  id,
  seen: false,
  clean: 0,
  tries: 0,
  slips: 0,
  dueAt: null,
  updatedAt: 0,
});

/** The row after the line was gone through. */
export function afterReading(row: OpeningProgress | undefined, id: string, now: number) {
  return { ...(row ?? nothing(id)), seen: true, updatedAt: now };
}

/**
 * The row after the line was played from memory. A line that is repeated before its day is
 * practice and nothing more: it does not come back later because of it.
 */
export function afterPractice(
  row: OpeningProgress | undefined,
  id: string,
  slips: number,
  now: number,
): OpeningProgress {
  const before = row ?? nothing(id);
  const next = { ...before, tries: before.tries + 1, slips, updatedAt: now };
  if (slips > 0) return { ...next, clean: 0, dueAt: dayAfter(now, DAYS[0]) };
  if (before.clean > 0 && !isDue(before, now)) return next;
  const clean = before.clean + 1;
  return { ...next, clean, dueAt: dayAfter(now, DAYS[Math.min(clean, DAYS.length - 1)]) };
}

/** In how many days a line comes back, counted in days of the calendar; 0 is today. */
export function daysUntil(dueAt: number, now: number): number {
  return Math.max(0, Math.round((dueAt - dayAfter(now, 0)) / 86_400_000));
}

// --- Reading and writing ---

type Rows = Readonly<Record<string, OpeningProgress>>;

const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;

/** The last millisecond a date can hold. */
const LATEST = 8.64e15;
const isTime = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value <= LATEST;

/** A row built again from the fields it has to have; null when one of them cannot be. */
export function openingRowFrom(value: unknown): OpeningProgress | null {
  if (typeof value !== 'object' || value === null) return null;
  const { id, seen, clean, tries, slips, dueAt, updatedAt } = value as Record<string, unknown>;
  if (typeof id !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) return null;
  if (typeof seen !== 'boolean' || !isCount(clean) || !isCount(tries) || !isCount(slips))
    return null;
  if (!(dueAt === null || isTime(dueAt)) || !isTime(updatedAt)) return null;
  return { id, seen, clean, tries, slips, dueAt, updatedAt };
}

function parse(text: string | null): Rows {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    if (!Array.isArray(list)) return {};
    return Object.fromEntries(
      list.flatMap((item) => {
        const row = openingRowFrom(item);
        return row ? [[row.id, row]] : [];
      }),
    );
  } catch {
    return {};
  }
}

// The text that was read last and what it says: a component that asks twice gets the same object.
let lastText: string | null = null;
let rows: Rows = {};
/** Where the browser keeps nothing the rows live as long as the page. */
let isKept = true;

export function openingRows(): Rows {
  if (!isKept) return rows;
  let text: string | null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    isKept = false;
    return rows;
  }
  if (text !== lastText) {
    lastText = text;
    rows = parse(text);
  }
  return rows;
}

const listeners = new Set<() => void>();

/** Puts these rows in the place of all that are saved. */
export function replaceOpeningRows(next: OpeningProgress[]): void {
  rows = Object.fromEntries(next.map((row) => [row.id, row]));
  try {
    lastText = next.length > 0 ? JSON.stringify(next) : null;
    if (lastText === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, lastText);
    isKept = true;
  } catch {
    isKept = false;
  }
  for (const listener of listeners) listener();
}

function save(row: OpeningProgress): void {
  replaceOpeningRows(Object.values({ ...openingRows(), [row.id]: row }));
}

/** The line has been gone through with its explanations. */
export function noteRead(id: string, now = Date.now()): void {
  save(afterReading(openingRows()[id], id, now));
}

/** The line has been played from memory, with so many mistakes and hints. */
export function notePractice(id: string, slips: number, now = Date.now()): OpeningProgress {
  const row = afterPractice(openingRows()[id], id, slips, now);
  save(row);
  return row;
}

function subscribe(listener: () => void): () => void {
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

/** The rows as they are now, by their ids. */
export function useOpeningRows(): Rows {
  return useSyncExternalStore(subscribe, openingRows);
}
