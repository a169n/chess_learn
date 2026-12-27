import { describe, expect, test } from 'vitest';
import { levelOf, solvedAt } from './level';

describe('levelOf', () => {
  test.each([
    [0, 1],
    [4, 1],
    [5, 2],
    [14, 2],
    [15, 3],
    [29, 3],
    [30, 4],
    [49, 4],
    [50, 5],
    [75, 6],
    [24_750, 100],
  ])('%i solved puzzles are level %i', (solved, level) => {
    expect(levelOf(solved).level).toBe(level);
  });

  test('says how far it is to the next level', () => {
    expect(levelOf(0)).toEqual({ level: 1, done: 0, needed: 5 });
    expect(levelOf(19)).toEqual({ level: 3, done: 4, needed: 15 });
  });

  test('takes a figure that is none for 0', () => {
    expect(levelOf(-3)).toEqual({ level: 1, done: 0, needed: 5 });
    expect(levelOf(Number.NaN)).toEqual({ level: 1, done: 0, needed: 5 });
  });
});

test('solvedAt says when a level is reached', () => {
  for (const level of [1, 2, 3, 10, 25]) {
    expect(levelOf(solvedAt(level))).toMatchObject({ level, done: 0 });
  }
  expect(solvedAt(25)).toBe(1500);
});
