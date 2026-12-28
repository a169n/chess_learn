import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { exportBackup, importBackup } from './backup';
import { areDaysKept, dayBook, daysFrom, noteDay, replaceDays, subscribeDays } from './days';
import { db } from './db';

const KEY = 'cl.days.v1';

beforeEach(async () => {
  localStorage.clear();
  replaceDays({});
  await db.clear();
});
afterEach(() => vi.restoreAllMocks());

describe('the days on which the puzzle was solved', () => {
  test('are kept by their date, and the first entry of a date stays', () => {
    noteDay('2026-12-28', 's');
    noteDay('2026-12-29', 'c');
    noteDay('2026-12-28', 'c');
    noteDay('2026-12-28', 'l');
    expect(dayBook()).toEqual({ '2026-12-28': 's', '2026-12-29': 'c' });
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(dayBook());
    // The same object as long as nothing has changed: React asks for it at every drawing.
    expect(dayBook()).toBe(dayBook());
  });

  test('are read again before each entry: another tab may have written one', () => {
    noteDay('2026-12-28', 'c');
    localStorage.setItem(KEY, '{"2026-12-28":"c","2026-12-29":"c"}');
    noteDay('2026-12-30', 's');
    expect(Object.keys(dayBook())).toEqual(['2026-12-28', '2026-12-29', '2026-12-30']);
  });

  test('whoever listens hears of an entry of this tab and of another', () => {
    const heard = vi.fn();
    const stop = subscribeDays(heard);
    noteDay('2026-12-28', 'c');
    expect(heard).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('storage'));
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    noteDay('2026-12-29', 'c');
    expect(heard).toHaveBeenCalledTimes(2);
  });

  test('what makes no sense is left out, and the rest stays', () => {
    localStorage.setItem(
      KEY,
      '{"2026-12-28":"c","2026-02-30":"c","soon":"c","2026-12-29":"x","2026-12-30":"l"}',
    );
    expect(dayBook()).toEqual({ '2026-12-28': 'c', '2026-12-30': 'l' });
    for (const text of ['{broken', '[]', 'null', '7', '"c"']) {
      localStorage.setItem(KEY, text);
      expect(dayBook(), text).toEqual({});
    }
  });

  test('last as long as the page where the browser keeps nothing', () => {
    expect(areDaysKept()).toBe(true);
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    noteDay('2026-12-28', 'c');
    noteDay('2026-12-29', 'c');
    expect(Object.keys(dayBook())).toHaveLength(2);
    expect(areDaysKept()).toBe(false);
  });
});

describe('in a backup', () => {
  test('they go into the file and come back from it, in the place of those that are there', async () => {
    noteDay('2026-12-28', 'c');
    noteDay('2026-12-29', 'l');
    const file = JSON.parse(JSON.stringify(await exportBackup())) as object;
    expect(file).toMatchObject({ days: { '2026-12-28': 'c', '2026-12-29': 'l' } });
    replaceDays({ '2027-01-01': 's' });
    expect(await importBackup(file)).toEqual({ ok: true });
    expect(dayBook()).toEqual({ '2026-12-28': 'c', '2026-12-29': 'l' });
  });

  test('an older file says nothing of them, so they stay; a new one says that there are none', async () => {
    const { days, ...older } = await exportBackup();
    expect(days).toEqual({});
    noteDay('2026-12-28', 'c');
    expect(await importBackup(older)).toEqual({ ok: true });
    expect(dayBook()).toEqual({ '2026-12-28': 'c' });
    expect(await importBackup({ ...older, days })).toEqual({ ok: true });
    expect(dayBook()).toEqual({});
  });

  test('a day that is none makes the file invalid, and nothing is changed', async () => {
    const file = await exportBackup();
    noteDay('2026-12-28', 'c');
    for (const days of [[], 'c', { '2026-12-28': 'x' }, { yesterday: 'c' }]) {
      expect(daysFrom(days, true)).toBeNull();
      expect(await importBackup({ ...file, days })).toEqual({ ok: false, error: 'invalid' });
    }
    expect(dayBook()).toEqual({ '2026-12-28': 'c' });
  });
});
