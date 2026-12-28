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

  // In these days 4, 11 and 18 are Mondays, and 3, 10 and 17 are Sundays.
  test('has one day of rest in each week from Monday to Sunday, which adds nothing', () => {
    expect(localDate(4).getDay()).toBe(1);
    expect(trailOf(range(4, 7), 9)).toEqual({ days: 4, best: 4, rested: true });
    expect(trailOf([...range(4, 7), 9], 9)).toEqual({ days: 5, best: 5, rested: true });
    expect(trailOf([...range(4, 7), 9, 10], 10)).toEqual({ days: 6, best: 6, rested: false });
    // Also right after the first day.
    expect(trailOf([4, 6], 6)).toEqual({ days: 2, best: 2, rested: true });
    // Thursday of one week and Wednesday of the next one: one gap in each row of the calendar.
    expect(trailOf([...range(4, 6), ...range(8, 12), 14], 14).days).toBe(9);
    // Sunday and Monday are in two weeks, too.
    expect(trailOf([...range(4, 9), ...range(12, 14)], 14)).toEqual({
      days: 9,
      best: 9,
      rested: false,
    });
    expect(trailOf(range(4, 9), 12).days).toBe(6);
    // Whichever day of each week it is, for a year.
    const year = range(0, 51).flatMap((week) =>
      range(4, 10)
        .filter((_, i) => i !== (week * 5) % 7)
        .map((day) => day + 7 * week),
    );
    expect(trailOf(year, year.at(-1)!).days).toBe(6 * 52);
  });

  test('is over after two missed days in one week, and the longest one stays', () => {
    expect(trailOf(range(4, 6), 9)).toEqual({ days: 0, best: 3, rested: false });
    expect(trailOf([4, 5, 7, 9], 9)).toEqual({ days: 1, best: 3, rested: false });
    // Today is not over yet: it is not missed.
    expect(trailOf([4, 5, 7], 8).days).toBe(3);
    expect(trailOf([4, 5, 7], 9).days).toBe(0);
    // The new one has a day of rest of its own, also in the same week.
    expect(trailOf([4, 7, 9], 9).days).toBe(2);
    // Three days in a row are too many wherever they are.
    expect(trailOf([...range(4, 8), 12], 12).days).toBe(1);
  });

  test('is not spoilt by a clock that was wrong once', () => {
    // It was ahead for a day: that date waits until it comes.
    expect(trailOf([...range(1, 9), 500], 9)).toEqual({ days: 9, best: 9, rested: false });
    expect(trailOf([...range(1, 9), 500], 10).days).toBe(9);
    // Somebody who has flown west has tomorrow's date already.
    expect(trailOf(range(1, 10), 9).days).toBe(10);
    // Yesterday was a rest, tomorrow's is solved and today's is still to be had.
    expect(trailOf([4, 5, 8], 7).days).toBe(3);
    expect(trailOf([4, 5, 7, 8], 7).days).toBe(4);
  });

  test('is quick enough to be reckoned each time', () => {
    const tenYears = range(0, 3649);
    const start = performance.now();
    for (let i = 0; i < 20; i++) trailOf(tenYears, 3649);
    expect((performance.now() - start) / 20).toBeLessThan(20);
  });

  test('stands alone: the home page has its text in a script', () => {
    const copy = new Function(`return (${trailOf})`)() as typeof trailOf;
    expect(copy([...range(4, 7), 9], 9)).toEqual({ days: 5, best: 5, rested: true });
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
