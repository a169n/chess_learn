import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import {
  db,
  DEFAULT_SETTINGS,
  exportBackup,
  dayBook,
  getSettings,
  noteDay,
  replaceDays,
  saveAnalysis,
  savedAnalysis,
  updateSettings,
} from '@/storage';

const ANALYSIS = {
  game: {
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    headers: {},
    moves: [[0, 'e2e4']] as [number, string][],
    at: 1,
  },
  orientation: 'white' as const,
  asked: null,
};
import { backupFileName, hasSavedWork, readBackupFile, resetEverything } from './savedData';

async function clean() {
  replaceDays({});
  await db.clear();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
  sessionStorage.clear();
}
beforeEach(clean);
afterEach(clean);

test('the file is named after the day, by the clock of the learner', () => {
  expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe('tai-chess-2026-01-05.json');
  expect(backupFileName(new Date(2026, 11, 27))).toBe('tai-chess-2026-12-27.json');
});

describe('reading a file', () => {
  test('a backup of the site is read, whatever else is wrong with it', async () => {
    const backup = await exportBackup();
    expect(readBackupFile(JSON.stringify(backup))).toEqual(backup);
    expect(readBackupFile(`\uFEFF${JSON.stringify(backup)}`)).toEqual(backup);
  });

  test.each(['', 'hello', '{"a": ', '[]', 'null', '12', '{}', '{"app":"another-site"}'])(
    '%j is not one',
    (text) => {
      expect(readBackupFile(text)).toBeNull();
    },
  );
});

describe('whether there is anything to lose', () => {
  test('nothing at first; settings alone do not count', async () => {
    expect(await hasSavedWork()).toBe(false);
    updateSettings({ boardTheme: 'blue' });
    expect(await hasSavedWork()).toBe(false);
  });

  test('a lesson, a puzzle or a game does', async () => {
    await db.puzzles.putAttempt({ puzzleId: 'a', solved: true, ratingAfter: 810, at: 1 });
    expect(await hasSavedWork()).toBe(true);
  });

  test('a day on which the puzzle of the day was solved does', async () => {
    noteDay('2026-12-28', 'l');
    expect(await hasSavedWork()).toBe(true);
  });

  test('an analysis does', async () => {
    saveAnalysis(ANALYSIS, 'browser');
    expect(await hasSavedWork()).toBe(true);
  });
});

test('a reset removes everything the site has saved, but not the language or the account', async () => {
  updateSettings({ boardTheme: 'blue' });
  await db.lessons.put({
    lessonId: 'the-rook',
    stepIndex: 1,
    completed: false,
    mistakes: 0,
    updatedAt: 1,
  });
  localStorage.setItem('cl.play.current', '{}');
  localStorage.setItem('cl.home.v1', '1');
  saveAnalysis(ANALYSIS, 'browser');
  saveAnalysis(ANALYSIS, 'tab');
  noteDay('2026-12-28', 'c');
  localStorage.setItem('cl.lang', 'ru');
  localStorage.setItem('cl.account', '{}');
  localStorage.setItem('another-site', 'kept');
  sessionStorage.setItem('cl.analysis.handed', '1. e4');

  await resetEverything();

  expect(getSettings()).toEqual(DEFAULT_SETTINGS);
  expect(await db.lessons.all()).toEqual([]);
  expect(localStorage.getItem('cl.play.current')).toBeNull();
  expect(savedAnalysis('browser')).toBeNull();
  expect(dayBook()).toEqual({});
  expect(savedAnalysis('tab')).toBeNull();
  expect(localStorage.getItem('cl.home.v1')).toBeNull();
  expect(localStorage.getItem('cl.lang')).toBe('ru');
  expect(localStorage.getItem('cl.account')).toBe('{}');
  expect(localStorage.getItem('another-site')).toBe('kept');
  expect(sessionStorage.getItem('cl.analysis.handed')).toBeNull();
});
