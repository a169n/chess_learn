// What is read from a file or from the browser may be anything: the questions that are asked of it.

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** How many of something, or a place in a list: a whole number from zero up. */
export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

/** The last millisecond a date can hold, counted from 1970. The first is as far before 1970. */
const LATEST_DATE = 8.64e15;

/** A time in milliseconds since 1970 that a date can hold: beyond that, no page could show it. */
export function isDate(value: unknown): value is number {
  return typeof value === 'number' && Math.abs(value) <= LATEST_DATE;
}

/** The time at which this site saved something, as `Date.now()` gave it: never before 1970. */
export function isTimeOfSaving(value: unknown): value is number {
  return isDate(value) && value >= 0;
}
