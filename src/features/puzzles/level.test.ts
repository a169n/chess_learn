import { describe, expect, test } from 'vitest';
import type { PuzzleProfile } from '@/storage';
import { levelReached } from './level';
import { type SolverEvent, solve, startPuzzle } from './solver';
import type { TrainerState } from './trainer';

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
    game: null,
    date: null,
    isOnTime: false,
    wasShown: false,
    limit: 10,
    noted: null,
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
