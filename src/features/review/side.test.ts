// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { learnerOf } from '@/storage';
import type { StoredGame } from '@/storage';
import { sideOfReview } from './side';

describe('the learner’s side of a saved game', () => {
  const game: StoredGame = {
    id: '1',
    pgn: '1. e4 e5',
    white: 'You',
    black: 'Computer',
    result: '1-0',
    source: 'play',
    createdAt: 1,
  };
  test('comes from the play page, and is both when nobody said', () => {
    expect(learnerOf({ ...game, meta: { learner: 'white' } })).toBe('w');
    expect(learnerOf({ ...game, meta: { learner: 'black' } })).toBe('b');
    expect(learnerOf(game)).toBeNull();
    expect(sideOfReview(game)).toBe('both');
  });
  test('the choice made in the review wins', () => {
    expect(sideOfReview({ ...game, meta: { learner: 'white', reviewSide: 'both' } })).toBe('both');
    expect(sideOfReview({ ...game, meta: { learner: 'white', reviewSide: 'junk' } })).toBe('w');
  });
});
