import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  analysisFrom,
  replaceAnalysis,
  saveAnalysis,
  savedAnalysis,
  type SavedAnalysis,
} from './lastAnalysis';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const analysis = (uci = 'e2e4'): SavedAnalysis => ({
  game: {
    fen: START,
    headers: { White: 'Anna' },
    moves: [
      [0, uci, 'The best by test'],
      [1, 'e7e5'],
    ],
    at: 2,
    comment: 'A game',
  },
  orientation: 'black',
  asked: null,
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

test('the tab has its own, and the browser the last one', () => {
  expect(savedAnalysis('tab')).toBeNull();
  saveAnalysis(analysis('e2e4'), 'tab');
  saveAnalysis(analysis('d2d4'), 'browser');
  expect(savedAnalysis('tab')).toEqual(analysis('e2e4'));
  expect(savedAnalysis('browser')).toEqual(analysis('d2d4'));
});

test('the one of a backup takes the place of both', () => {
  saveAnalysis(analysis('e2e4'), 'tab');
  saveAnalysis(analysis('e2e4'), 'browser');
  replaceAnalysis(analysis('d2d4'));
  expect(savedAnalysis('tab')).toBeNull();
  expect(savedAnalysis('browser')).toEqual(analysis('d2d4'));
  replaceAnalysis(null);
  expect(savedAnalysis('browser')).toBeNull();
});

test('nothing is thrown without storage', () => {
  vi.stubGlobal('sessionStorage', undefined);
  vi.stubGlobal('localStorage', undefined);
  expect(() => saveAnalysis(analysis(), 'tab')).not.toThrow();
  expect(() => replaceAnalysis(analysis())).not.toThrow();
  expect(savedAnalysis('browser')).toBeNull();
});

describe('what storage or a file holds', () => {
  test('is built again from the fields that are known', () => {
    const { game } = analysis();
    expect(analysisFrom({ ...analysis(), more: 1, game: { ...game, more: 2 } })).toEqual(
      analysis(),
    );
    expect(analysisFrom({ game, orientation: 'up' })).toEqual({
      game,
      orientation: 'white',
      asked: null,
    });
  });

  test.each([
    null,
    'text',
    {},
    { game: null },
    { game: { ...analysis().game, fen: 5 } },
    { game: { ...analysis().game, headers: null } },
    { game: { ...analysis().game, headers: { White: 1 } } },
    { game: { ...analysis().game, moves: 'e4' } },
    { game: { ...analysis().game, moves: [['0', 'e2e4']] } },
    { game: { ...analysis().game, moves: [[0, 'e2e4', 7]] } },
    { game: { ...analysis().game, at: -1 } },
    { game: { ...analysis().game, comment: 1 } },
  ])('is refused when it is something else: %j', (value) => {
    expect(analysisFrom(value)).toBeNull();
  });
});
