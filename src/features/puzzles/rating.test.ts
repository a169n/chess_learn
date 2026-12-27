import { describe, expect, test } from 'vitest';
import { DEFAULT_PUZZLE_PROFILE } from '@/storage';
import { expectedScore, ratingAfter, recordResult } from './rating';

const solved = { solved: true, hinted: false };
const solvedWithHint = { solved: true, hinted: true };
const failed = { solved: false, hinted: false };

describe('expectedScore', () => {
  test('is even for equal ratings and follows the Elo curve', () => {
    expect(expectedScore(800, 800)).toBe(0.5);
    expect(expectedScore(800, 1200)).toBeCloseTo(1 / 11, 10);
    expect(expectedScore(1200, 800)).toBeCloseTo(10 / 11, 10);
  });
});

describe('ratingAfter', () => {
  test.each([
    ['an equal puzzle solved', 800, 800, solved, 816],
    ['an equal puzzle failed', 800, 800, failed, 784],
    ['a much harder puzzle solved', 800, 1200, solved, 829],
    ['a much harder puzzle failed', 800, 1200, failed, 797],
    ['a much easier puzzle solved', 1200, 800, solved, 1203],
    ['a much easier puzzle failed', 1200, 800, failed, 1171],
    ['half the gain after a hint', 800, 800, solvedWithHint, 808],
    ['half the gain after a hint, harder puzzle', 800, 1200, solvedWithHint, 815],
  ])('%s: %i against %i', (_, rating, puzzleRating, result, after) => {
    expect(ratingAfter(rating, puzzleRating, result)).toBe(after);
  });

  test('a hint does not soften a failure', () => {
    expect(ratingAfter(800, 800, { solved: false, hinted: true })).toBe(784);
  });

  test('never falls below 100', () => {
    expect(ratingAfter(105, 100, failed)).toBe(100);
    expect(ratingAfter(100, 400, failed)).toBe(100);
  });

  test('is a whole number, also when a backup brought one that is not', () => {
    expect(ratingAfter(800.4, 800, solved)).toBe(816);
  });
});

describe('recordResult', () => {
  const puzzle = { id: 'aaaaa', rating: 800 };

  test('a solved puzzle raises the rating and the streak', () => {
    const outcome = recordResult(DEFAULT_PUZZLE_PROFILE, puzzle, solved, 1234);
    expect(outcome).toEqual({
      profile: { rating: 816, solved: 1, failed: 0, streak: 1, bestStreak: 1 },
      attempt: { puzzleId: 'aaaaa', solved: true, ratingAfter: 816, at: 1234 },
      change: 16,
    });
    expect(DEFAULT_PUZZLE_PROFILE.rating).toBe(800);
  });

  test('a failed puzzle ends the streak and keeps the best one', () => {
    const before = { rating: 800, solved: 9, failed: 2, streak: 4, bestStreak: 6 };
    const outcome = recordResult(before, puzzle, failed, 5);
    expect(outcome.profile).toEqual({
      rating: 784,
      solved: 9,
      failed: 3,
      streak: 0,
      bestStreak: 6,
    });
    expect(outcome.attempt).toEqual({ puzzleId: 'aaaaa', solved: false, ratingAfter: 784, at: 5 });
    expect(outcome.change).toBe(-16);
  });

  test('a new longest streak becomes the best one', () => {
    const before = { rating: 800, solved: 9, failed: 2, streak: 6, bestStreak: 6 };
    const { profile } = recordResult(before, puzzle, solvedWithHint, 5);
    expect(profile).toMatchObject({ rating: 808, streak: 7, bestStreak: 7 });
  });

  test('the change is what the rating really moved by', () => {
    const before = { ...DEFAULT_PUZZLE_PROFILE, rating: 105 };
    expect(recordResult(before, { id: 'aaaaa', rating: 100 }, failed, 5).change).toBe(-5);
  });
});
