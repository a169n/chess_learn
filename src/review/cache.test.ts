import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '@/storage';
import { loadEvals, reviewKey, saveEvals } from './cache';
import { evalsFor, gameOf, win } from './testing';

const game = gameOf('1. e4 e5 2. Nf3');
const evals = evalsFor(game, { 0: [[win(52), 'e2e4 e7e5']] });

beforeEach(() => db.clear());

describe('reviewKey', () => {
  test('is made from the start, the moves and the depth, not from the names', () => {
    const named = { ...game, headers: { White: 'Somebody' } };
    expect(reviewKey(named, 14)).toBe(reviewKey(game, 14));
    expect(reviewKey(game, 18)).not.toBe(reviewKey(game, 14));
    expect(reviewKey(gameOf('1. e4 e5'), 14)).not.toBe(reviewKey(game, 14));
    const fen = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';
    const other = '4k3/8/8/8/8/4P3/8/4K3 w - - 0 1';
    expect(reviewKey(gameOf('1. Kd2', fen), 14)).not.toBe(reviewKey(gameOf('1. Kd2', other), 14));
  });
});

describe('the cache of evaluations', () => {
  test('gives back what was saved for that game and depth', async () => {
    expect(await loadEvals(game, 14)).toBeNull();
    await saveEvals(game, 14, evals);
    expect(await loadEvals(game, 14)).toEqual(evals);
    expect(await loadEvals(game, 10)).toBeNull();
    expect(await loadEvals(gameOf('1. e4 e5 2. Nc3'), 14)).toBeNull();
  });

  test.each([
    ['nothing', null],
    ['something else', { moves: [] }],
    ['too few positions', evals.slice(1)],
    ['another position', evals.map((item) => ({ ...item, fen: game.startFen }))],
    ['a line without a score', evals.map((item) => ({ ...item, lines: [{ pv: ['e2e4'] }] }))],
    ['a line without moves', evals.map((item) => ({ ...item, lines: [{ score: win(50) }] }))],
    ['a position without an evaluation', evals.map((item) => ({ ...item, lines: [] }))],
  ])('does not give back %s', async (_name, data) => {
    await db.reviews.put({ key: reviewKey(game, 14), depth: 14, data, createdAt: 1 });
    expect(await loadEvals(game, 14)).toBeNull();
  });
});
