// @vitest-environment node
//
// Astro builds the pages in Node, and a page may import this module there. So this file
// runs without a browser: there is no window and no indexedDB, and nothing may depend on one.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';
import * as storage from './index';

test('these tests run without a browser', () => {
  expect(typeof window).toBe('undefined');
  expect(typeof indexedDB).toBe('undefined');
});

test('the module offers what the other parts of the site use', () => {
  expect(Object.keys(storage).sort()).toEqual([
    'ANIMATION_MS',
    'DAYS_KEY',
    'DEFAULT_PUZZLE_PROFILE',
    'DEFAULT_SETTINGS',
    'LOOK',
    'REVIEW_DEPTH',
    'areDaysKept',
    'areMistakesKept',
    'dayAfter',
    'dayBook',
    'daysUntil',
    'db',
    'exportBackup',
    'getSettings',
    'importBackup',
    'isDue',
    'isKnown',
    'isLearnt',
    'isWaiting',
    'learnerOf',
    'lineKey',
    'lookedKey',
    'mistakeBook',
    'noteDay',
    'noteGame',
    'notePractice',
    'noteRead',
    'noteTry',
    'openingRows',
    'outcomeFor',
    'putAway',
    'replaceDays',
    'replaceMistakes',
    'replaceOpeningRows',
    'saveAnalysis',
    'savedAgain',
    'savedAnalysis',
    'subscribeSettings',
    'updateSettings',
    'useDays',
    'useMistakes',
    'useOpeningRows',
    'useSettings',
  ]);
});

test('a component that uses the settings renders to HTML with the defaults', () => {
  function BoardTheme() {
    const [settings] = storage.useSettings();
    return createElement('p', null, `${settings.boardTheme} ${settings.volume}`);
  }

  expect(renderToString(createElement(BoardTheme))).toBe('<p>wood 0.6</p>');
});

test('settings work from memory', () => {
  const seen: string[] = [];
  const unsubscribe = storage.subscribeSettings(() => seen.push(storage.getSettings().notation));

  storage.updateSettings({ notation: 'russian' });
  unsubscribe();

  expect(storage.getSettings()).toEqual({
    boardTheme: 'wood',
    pieceSet: 'carved',
    showCoordinates: true,
    showLegalMoves: true,
    animation: 'normal',
    sound: true,
    volume: 0.6,
    notation: 'russian',
    autoQueen: false,
    reviewDepth: 'standard',
    hideBetter: false,
    analysisLines: 1,
    rulesSkipped: false,
    asksSure: false,
  });
  expect(seen).toEqual(['russian']);
});

test('saved data and backups work from memory', async () => {
  const progress = {
    lessonId: 'the-rook',
    stepIndex: 3,
    completed: false,
    mistakes: 1,
    updatedAt: 1_766_750_000_000,
  };
  await storage.db.lessons.put(progress);
  expect(await storage.db.lessons.get('the-rook')).toEqual(progress);

  const backup = await storage.exportBackup();
  await storage.db.clear();
  expect(await storage.db.lessons.all()).toEqual([]);

  expect(await storage.importBackup(JSON.parse(JSON.stringify(backup)))).toEqual({ ok: true });
  expect(await storage.db.lessons.all()).toEqual([progress]);
});
