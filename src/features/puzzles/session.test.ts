import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Puzzle } from './puzzleData';
import { type Kept, forgetPuzzle, keepPuzzle, keptPuzzle } from './session';

const PUZZLE: Puzzle = {
  id: 'aaaaa',
  fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1',
  moves: ['g8h8', 'a1a8'],
  rating: 469,
  themes: ['mateIn1', 'endgame'],
};
const KEPT: Kept = {
  source: 'fork',
  puzzle: PUZZLE,
  hinted: true,
  result: { solved: false, hinted: true },
  end: 'shown',
  isPractice: true,
  change: -16,
};

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe('the puzzle on the board', () => {
  test('of a day has a place of its own', () => {
    const day: Kept = {
      ...KEPT,
      source: 'day',
      date: '2026-12-28',
      isOnTime: true,
      wasShown: true,
    };
    keepPuzzle(KEPT);
    keepPuzzle(day);
    expect(keptPuzzle()).toEqual(KEPT);
    expect(keptPuzzle('day')).toEqual(day);
    forgetPuzzle();
    expect(keptPuzzle()).toBeNull();
    expect(keptPuzzle('day')).toEqual(day);
  });

  test('is kept as it was', () => {
    keepPuzzle(KEPT);
    expect(keptPuzzle()).toEqual(KEPT);
    const fresh: Kept = {
      ...KEPT,
      hinted: false,
      result: null,
      end: null,
      isPractice: false,
      change: null,
    };
    keepPuzzle(fresh);
    expect(keptPuzzle()).toEqual(fresh);
  });

  test('is gone once it is forgotten', () => {
    keepPuzzle(KEPT);
    forgetPuzzle();
    expect(keptPuzzle()).toBeNull();
  });

  test('is null where nothing, or something else, is kept', () => {
    expect(keptPuzzle()).toBeNull();
    keepPuzzle(KEPT);
    const [key] = Object.keys(sessionStorage);
    const good = JSON.parse(sessionStorage.getItem(key)!) as Record<string, unknown>;
    for (const bad of [
      'no json',
      'null',
      '[]',
      JSON.stringify({ ...good, row: ['aaaaa'] }),
      JSON.stringify({ ...good, source: 'tricks' }),
      JSON.stringify({ ...good, result: 'solved' }),
      JSON.stringify({ ...good, end: 'soon' }),
      JSON.stringify({ ...good, isPractice: 1 }),
      JSON.stringify({ ...good, change: '5' }),
    ]) {
      sessionStorage.setItem(key, bad);
      expect(keptPuzzle(), bad).toBeNull();
    }
  });

  test('a browser without storage does no harm', () => {
    vi.stubGlobal('sessionStorage', undefined);
    expect(() => keepPuzzle(KEPT)).not.toThrow();
    expect(() => forgetPuzzle()).not.toThrow();
    expect(keptPuzzle()).toBeNull();
    vi.unstubAllGlobals();
  });
});
