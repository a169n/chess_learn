import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  FIRST_DAY,
  LIST_DAYS,
  dateOf,
  dayFrom,
  dayOf,
  isAskable,
  localDate,
  placeInList,
  thingAt,
  trailOf,
} from './days';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);
const zone = process.env.TZ;
afterEach(() => {
  vi.stubEnv('TZ', zone ?? '');
  vi.unstubAllEnvs();
});

describe('which day it is', () => {
  test('is the date on the wall of the learner', () => {
    expect(dayOf(new Date(2026, 11, 28, 0, 0, 0).getTime())).toBe(FIRST_DAY);
    expect(dayOf(new Date(2026, 11, 28, 23, 59, 59).getTime())).toBe(FIRST_DAY);
    expect(dayOf(new Date(2026, 11, 29, 0, 0, 0).getTime())).toBe(FIRST_DAY + 1);
    expect(dateOf(FIRST_DAY)).toBe('2026-12-28');
    expect(localDate(FIRST_DAY).getDate()).toBe(28);
    // The list begins on a Monday, and so does every week of it.
    expect(localDate(FIRST_DAY).getDay()).toBe(1);
    expect(LIST_DAYS % 7).toBe(0);
  });

  // Clocks that go forward or back, by an hour or by half of one, at midnight too.
  test.each([
    'Asia/Almaty',
    'Europe/Berlin',
    'America/New_York',
    'Australia/Lord_Howe',
    'Pacific/Kiritimati',
    'America/St_Johns',
    'Africa/Cairo',
  ])('every date comes once and in order, all year round (%s)', (name) => {
    vi.stubEnv('TZ', name);
    let before = dayOf(Date.UTC(2026, 11, 28));
    for (let hour = 1; hour < 24 * 800; hour++) {
      const time = Date.UTC(2026, 11, 28) + hour * 3_600_000;
      const day = dayOf(time);
      const date = new Date(time);
      expect(day === before || day === before + 1).toBe(true);
      expect(localDate(day).getDate()).toBe(date.getDate());
      before = day;
    }
  });

  test('the same evening is another date in another place', () => {
    const time = Date.UTC(2027, 0, 5, 20);
    vi.stubEnv('TZ', 'Asia/Almaty');
    expect(dateOf(dayOf(time))).toBe('2027-01-06');
    vi.stubEnv('TZ', 'America/New_York');
    expect(dateOf(dayOf(time))).toBe('2027-01-05');
  });
});

describe('a date in an address', () => {
  test('is read when it is one', () => {
    expect(dayFrom('2027-01-05')).toBe(FIRST_DAY + 8);
    expect(dayFrom('2028-02-29')).toBe(dayFrom('2028-03-01')! - 1);
    for (const text of ['', '2027-1-5', '2027-02-30', '2027-13-01', 'tomorrow', '27-01-05', null])
      expect(dayFrom(text), String(text)).toBeNull();
  });

  test('opens a day that has begun somewhere on earth, and none before the first', () => {
    const now = Date.UTC(2027, 0, 5, 12);
    const day = dayFrom('2027-01-05')!;
    expect(isAskable(day, now)).toBe(true);
    // On the first of the islands it is the sixth already.
    expect(isAskable(day + 1, now)).toBe(true);
    expect(isAskable(day + 1, Date.UTC(2027, 0, 5, 9))).toBe(false);
    expect(isAskable(day + 2, now)).toBe(false);
    expect(isAskable(FIRST_DAY, now)).toBe(true);
    expect(isAskable(FIRST_DAY - 1, now)).toBe(false);
  });
});

test('the list begins again when it is at its end, and a clock that is behind has its place', () => {
  expect(placeInList(FIRST_DAY)).toBe(0);
  expect(placeInList(FIRST_DAY + LIST_DAYS - 1)).toBe(LIST_DAYS - 1);
  expect(placeInList(FIRST_DAY + LIST_DAYS)).toBe(0);
  expect(placeInList(FIRST_DAY - 1)).toBe(LIST_DAYS - 1);
});

describe('the trail', () => {
  test('grows by one with each day', () => {
    expect(trailOf([], 5)).toEqual({ days: 0, best: 0, rested: false });
    expect(trailOf([5], 5)).toEqual({ days: 1, best: 1, rested: false });
    expect(trailOf(range(1, 9), 9).days).toBe(9);
    // Before today's puzzle is solved it is what it was yesterday.
    expect(trailOf(range(1, 9), 10).days).toBe(9);
    // The order in which the days were written does not matter.
    expect(trailOf([3, 1, 2], 3).days).toBe(3);
  });

  test('has one day of rest in seven, which adds nothing', () => {
    expect(trailOf(range(1, 9), 11)).toEqual({ days: 9, best: 9, rested: false });
    expect(trailOf([...range(1, 9), 11], 11)).toEqual({ days: 10, best: 10, rested: true });
    expect(trailOf([...range(1, 9), 11, 12], 12)).toEqual({ days: 11, best: 11, rested: false });
    // Also right after the first day.
    expect(trailOf([1, 3], 3).days).toBe(2);
    // Six days after the first rest: too soon. Seven: fine.
    expect(trailOf([...range(1, 9), ...range(11, 15), 17], 17).days).toBe(1);
    expect(trailOf([...range(1, 9), ...range(11, 16), 18], 18).days).toBe(16);
  });

  test('is over after two days, and the longest one stays', () => {
    expect(trailOf(range(1, 9), 12)).toEqual({ days: 0, best: 9, rested: false });
    expect(trailOf([...range(1, 9), 12], 12)).toEqual({ days: 1, best: 9, rested: false });
    // The new one has a day of rest of its own.
    expect(trailOf([...range(1, 9), 11, 14, 16], 16).days).toBe(2);
    // One that comes every second day begins again each time the rest is used up.
    expect(trailOf([1, 3, 5, 7], 7).days).toBe(2);
  });

  test('is not spoilt by a clock that was wrong once', () => {
    // It was ahead for a day: that date waits until it comes.
    expect(trailOf([...range(1, 9), 500], 9)).toEqual({ days: 9, best: 9, rested: false });
    expect(trailOf([...range(1, 9), 500], 10).days).toBe(9);
    // Somebody who has flown west has tomorrow's date already.
    expect(trailOf(range(1, 10), 9).days).toBe(10);
  });

  test('is quick enough to be reckoned each time', () => {
    const tenYears = range(0, 3649);
    const start = performance.now();
    for (let i = 0; i < 20; i++) trailOf(tenYears, 3649);
    expect((performance.now() - start) / 20).toBeLessThan(20);
  });

  test('stands alone: the home page has its text in a script', () => {
    const copy = new Function(`return (${trailOf})`)() as typeof trailOf;
    expect(copy([...range(1, 9), 11], 11)).toEqual({ days: 10, best: 10, rested: true });
  });
});

test('things are found on five days', () => {
  expect([1, 2, 3, 7, 8, 30, 100, 365].map(thingAt)).toEqual([
    'print',
    null,
    'bridle',
    'shoe',
    null,
    'saddle',
    'yurt',
    null,
  ]);
});
