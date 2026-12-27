import { describe, expect, test } from 'vitest';
import type { PuzzleProfile } from '@/storage';
import { levelOf, levelReached } from './level';
import { type SolverEvent, solve, startPuzzle } from './solver';
import type { TrainerState } from './trainer';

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

describe('levelReached', () => {
  const puzzle = {
    id: 'aaaaa',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1',
    moves: ['g8h8', 'a1a8'],
    rating: 800,
    themes: [],
  };
  const right: SolverEvent[] = [{ type: 'step' }, { type: 'move', move: { from: 'a1', to: 'a8' } }];
  const wrong: SolverEvent[] = [{ type: 'step' }, { type: 'move', move: { from: 'a1', to: 'a7' } }];
  const state = (events: SolverEvent[], solved: number, change: number | null): TrainerState => ({
    status: 'ready',
    source: 'mixed',
    solver: events.reduce(solve, startPuzzle(puzzle)),
    profile: { rating: 800, solved, failed: 0, streak: 0, bestStreak: 0 } satisfies PuzzleProfile,
    change,
  });

  test('is the level that the puzzle on the board has brought', () => {
    expect(levelReached(state(right, 5, 16))).toBe(2);
    expect(levelReached(state(right, 15, 16))).toBe(3);
  });

  test('is null at any other number, before the result is saved, and without a solution', () => {
    expect(levelReached(state(right, 6, 16))).toBeNull();
    expect(levelReached(state(right, 0, 16))).toBeNull();
    expect(levelReached(state(right, 5, null))).toBeNull();
    expect(levelReached(state(wrong, 5, -16))).toBeNull();
    expect(levelReached(state([{ type: 'step' }], 5, null))).toBeNull();
    expect(levelReached({ ...state(right, 5, 16), profile: null })).toBeNull();
  });

  test('is null in a practice try', () => {
    expect(levelReached(state([...right, { type: 'retry' }, ...right], 5, 16))).toBeNull();
  });
});
