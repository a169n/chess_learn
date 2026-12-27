import { beforeEach, describe, expect, test, vi } from 'vitest';
import { exportBackup, importBackup } from './backup';
import { db } from './db';
import {
  afterPractice,
  afterReading,
  daysUntil,
  isDue,
  isKnown,
  notePractice,
  noteRead,
  openingRowFrom,
  openingRows,
  replaceOpeningRows,
} from './openings';

const ID = 'italian-game/main';
const DAY = 86_400_000;
/** An afternoon, by the learner's clock. */
const NOW = new Date(2026, 11, 27, 15).getTime();

beforeEach(async () => {
  localStorage.clear();
  replaceOpeningRows([]);
  await db.clear();
});

describe('when a line comes back', () => {
  test('later each time that it went without a mistake', () => {
    let row = afterPractice(undefined, ID, 0, NOW);
    let now = NOW;
    const waits = [daysUntil(row.dueAt!, now)];
    for (let time = 0; time < 6; time += 1) {
      now = row.dueAt! + DAY / 2;
      expect(isDue(row, now)).toBe(true);
      row = afterPractice(row, ID, 0, now);
      waits.push(daysUntil(row.dueAt!, now));
    }
    expect(waits).toEqual([3, 7, 16, 35, 90, 90, 90]);
    expect(isKnown(row)).toBe(true);
  });

  test('tomorrow after a mistake, from the morning on', () => {
    const known = afterPractice(undefined, ID, 0, NOW);
    const row = afterPractice(known, ID, 2, NOW);
    expect(row).toMatchObject({ clean: 0, slips: 2, tries: 2 });
    expect(isKnown(row)).toBe(false);
    expect(isDue(row, NOW)).toBe(false);
    expect(isDue(row, new Date(2026, 11, 28, 6).getTime())).toBe(true);
  });

  test('to repeat it before its day does not put it off', () => {
    const row = afterPractice(undefined, ID, 0, NOW);
    expect(afterPractice(row, ID, 0, NOW + DAY)).toMatchObject({ clean: 1, dueAt: row.dueAt });
  });

  test('a line that was only read does not come back', () => {
    const row = afterReading(undefined, ID, NOW);
    expect(row).toMatchObject({ seen: true, dueAt: null });
    expect(isDue(row, NOW + 1000 * DAY)).toBe(false);
  });
});

describe('what is kept', () => {
  test('is there for the next page, and another tab is heard', () => {
    noteRead(ID, NOW);
    notePractice(ID, 0, NOW);
    expect(openingRows()[ID]).toMatchObject({ seen: true, clean: 1 });
    const other = { ...openingRows()[ID], id: 'italian-game/two-knights' };
    localStorage.setItem('cl.openings.v1', JSON.stringify([other]));
    expect(Object.keys(openingRows())).toEqual(['italian-game/two-knights']);
  });

  test('is read only as far as it makes sense', () => {
    const row = afterPractice(undefined, ID, 0, NOW);
    expect(openingRowFrom(row)).toEqual(row);
    for (const wrong of [
      null,
      { ...row, id: 'main' },
      { ...row, clean: -1 },
      { ...row, dueAt: 'soon' },
      { ...row, updatedAt: Infinity },
    ]) {
      expect(openingRowFrom(wrong)).toBeNull();
    }
    localStorage.setItem('cl.openings.v1', '{broken');
    expect(openingRows()).toEqual({});
  });

  test('lasts as long as the page where the browser keeps nothing', () => {
    const spy = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    noteRead(ID, NOW);
    expect(openingRows()[ID].seen).toBe(true);
    spy.mockRestore();
    replaceOpeningRows([]);
  });
});

describe('a backup', () => {
  test('has the openings and brings them back', async () => {
    notePractice(ID, 1, NOW);
    const backup = JSON.parse(JSON.stringify(await exportBackup()));
    replaceOpeningRows([]);
    expect(await importBackup(backup)).toEqual({ ok: true });
    expect(openingRows()[ID]).toMatchObject({ slips: 1, tries: 1 });
  });

  test('of the time before the openings loads, and has none', async () => {
    const old = JSON.parse(JSON.stringify(await exportBackup()));
    expect(old).not.toHaveProperty('openings');
    noteRead(ID, NOW);
    expect(await importBackup(old)).toEqual({ ok: true });
    expect(openingRows()).toEqual({});
  });

  test('with a damaged row changes nothing', async () => {
    noteRead(ID, NOW);
    const backup = JSON.parse(JSON.stringify(await exportBackup()));
    backup.openings[0].tries = 1.5;
    expect(await importBackup(backup)).toEqual({ ok: false, error: 'invalid' });
    expect(openingRows()[ID].seen).toBe(true);
  });
});
