// @vitest-environment node
import { expect, test } from 'vitest';
import type { Color, Label } from '@/chess';
import { keyMoments, nextKeyMoment } from './keyMoments';
import type { GameReview } from './types';

const labels: Label[] = [
  ...(['theory', 'mistake', 'best', 'good', 'inaccuracy', 'blunder', 'missed'] as const),
  ...(['forced', 'superb', 'strong', 'excellent'] as const),
];
const review = {
  moves: labels.map((label, i) => ({ ply: i + 1, color: (i % 2 ? 'b' : 'w') as Color, label })),
} as Pick<GameReview, 'moves'> as GameReview;

test('the key moments of a side are its errors, its brilliant and its strong moves', () => {
  expect(keyMoments(review, 'both').map((move) => move.ply)).toEqual([2, 5, 6, 7, 9, 10]);
  expect(keyMoments(review, 'w').map((move) => move.ply)).toEqual([5, 7, 9]);
  expect(keyMoments(review, 'b').map((move) => move.ply)).toEqual([2, 6, 10]);
});

test('the next one after a ply, and from the end the first one again', () => {
  expect(nextKeyMoment(review, 'both', 0)?.ply).toBe(2);
  expect(nextKeyMoment(review, 'both', 2)?.ply).toBe(5);
  expect(nextKeyMoment(review, 'w', 2)?.ply).toBe(5);
  expect(nextKeyMoment(review, 'both', 7)?.ply).toBe(9);
  expect(nextKeyMoment(review, 'both', 10)?.ply).toBe(2);
  expect(nextKeyMoment({ ...review, moves: [] }, 'both', 0)).toBeNull();
});
