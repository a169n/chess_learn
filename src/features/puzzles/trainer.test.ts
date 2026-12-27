import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DEFAULT_PUZZLE_PROFILE, db } from '@/storage';
import { levelReached } from './level';
import type { Puzzle, PuzzleSource } from './puzzleData';
import { type Kept, keepPuzzle, keptPuzzle } from './session';
import { fenToSolve, positionOf } from './solver';
import { type TrainerOptions, createTrainer } from './trainer';

// 1. … Kh8 and one move, the mate Ra8#.
const puzzle = (id: string, rating = 800): Puzzle => ({
  id,
  fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1',
  moves: ['g8h8', 'a1a8'],
  rating,
  themes: ['mateIn1'],
});
const RIGHT = { from: 'a1', to: 'a8' };
const WRONG = { from: 'a1', to: 'a7' };

type Pick = NonNullable<TrainerOptions['pick']>;
/** Serves the puzzles one after the other, leaving out the ones that are used. */
const serve = (...puzzles: Puzzle[]) =>
  vi.fn<Pick>(async ({ used }) => puzzles.find(({ id }) => !used.has(id)) ?? null);

/** Lets everything that is under way come to its end. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

function trainer(pick: Pick, options: Partial<TrainerOptions> = {}) {
  return createTrainer({ pick, now: () => 77, hasReturned: () => false, ...options });
}

async function opened(pick: Pick, source: PuzzleSource = 'mixed', options = {}) {
  const made = trainer(pick, options);
  made.open(source);
  await settle();
  return made;
}

/** The trainer with the learner to move. */
async function solving(pick: Pick, options = {}) {
  const made = await opened(pick, 'mixed', options);
  made.dispatch({ type: 'step' });
  return made;
}

beforeEach(async () => {
  sessionStorage.clear();
  await db.clear();
});
afterEach(() => vi.restoreAllMocks());

describe('opening', () => {
  test('asks for a puzzle near the saved rating and puts it on the board', async () => {
    await db.puzzles.saveProfile({ ...DEFAULT_PUZZLE_PROFILE, rating: 1234 });
    await db.puzzles.putAttempt({ puzzleId: 'a', solved: true, ratingAfter: 1, at: 1 });
    const pick = serve(puzzle('a'), puzzle('b'));
    const made = trainer(pick);
    expect(made.getState()).toMatchObject({ status: 'loading', solver: null, profile: null });
    made.open('fork');
    await settle();
    expect(pick).toHaveBeenCalledTimes(1);
    expect(pick.mock.calls[0][0]).toMatchObject({ source: 'fork', rating: 1234 });
    expect(made.getState()).toMatchObject({
      status: 'ready',
      source: 'fork',
      change: null,
      profile: { rating: 1234 },
      solver: { phase: 'intro', puzzle: { id: 'b' } },
    });
  });

  test('the same source again changes nothing', async () => {
    const pick = serve(puzzle('a'), puzzle('b'));
    const made = await opened(pick);
    const before = made.getState();
    made.open('mixed');
    await settle();
    expect(made.getState()).toBe(before);
    expect(pick).toHaveBeenCalledTimes(1);
  });

  test('an answer that comes after the source was changed is not shown', async () => {
    let answerFirst: (puzzle: Puzzle) => void = () => {};
    const pick = vi
      .fn<Pick>()
      .mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)))
      .mockResolvedValueOnce(puzzle('second'));
    const made = trainer(pick);
    made.open('fork');
    await settle();
    made.open('pin');
    await settle();
    answerFirst(puzzle('first'));
    await settle();
    expect(made.getState()).toMatchObject({ source: 'pin', solver: { puzzle: { id: 'second' } } });
  });

  test('a source with nothing left says so', async () => {
    const made = await opened(serve());
    expect(made.getState()).toMatchObject({ status: 'empty', solver: null });
  });

  test('a failure says so, and next() tries again', async () => {
    const pick = serve(puzzle('a'));
    pick.mockRejectedValueOnce(new Error('puzzles-unavailable'));
    const made = await opened(pick);
    expect(made.getState().status).toBe('failed');
    made.next();
    expect(made.getState().status).toBe('loading');
    await settle();
    expect(made.getState()).toMatchObject({ status: 'ready', solver: { puzzle: { id: 'a' } } });
  });
});

describe('the result', () => {
  test('a solved puzzle raises the rating and is saved', async () => {
    const made = await solving(serve(puzzle('a')));
    expect(made.dispatch({ type: 'move', move: RIGHT })).toBe(true);
    expect(made.getState().solver?.phase).toBe('solved');
    await settle();
    const profile = { rating: 816, solved: 1, failed: 0, streak: 1, bestStreak: 1 };
    expect(made.getState()).toMatchObject({ profile, change: 16 });
    expect(await db.puzzles.profile()).toEqual(profile);
    expect(await db.puzzles.attempt('a')).toEqual({
      puzzleId: 'a',
      solved: true,
      ratingAfter: 816,
      at: 77,
    });
  });

  test('what it brings is there with it, and saving it is no news', async () => {
    await db.puzzles.saveProfile({ rating: 800, solved: 4, failed: 0, streak: 4, bestStreak: 4 });
    const made = await solving(serve(puzzle('a')));
    const heard = vi.fn();
    made.subscribe(heard);
    made.dispatch({ type: 'move', move: RIGHT });
    // The bubble names a new level at once, and never says anything else first.
    expect(made.getState()).toMatchObject({ change: 16, profile: { rating: 816, solved: 5 } });
    expect(levelReached(made.getState())).toBe(2);
    await settle();
    expect(await db.puzzles.profile()).toMatchObject({ rating: 816, solved: 5 });
    expect(heard).toHaveBeenCalledOnce();
  });

  test('a hint halves the gain', async () => {
    const made = await solving(serve(puzzle('a')));
    made.dispatch({ type: 'hint' });
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(made.getState().change).toBe(8);
  });

  test('a wrong move counts at once, and what follows counts no more', async () => {
    const made = await solving(serve(puzzle('a')));
    made.dispatch({ type: 'move', move: WRONG });
    await settle();
    expect(made.getState()).toMatchObject({ change: -16, profile: { rating: 784, failed: 1 } });
    made.dispatch({ type: 'retry' });
    made.dispatch({ type: 'move', move: WRONG });
    made.dispatch({ type: 'retry' });
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(made.getState()).toMatchObject({
      change: -16,
      solver: { phase: 'solved', result: { solved: false } },
    });
    expect(await db.puzzles.profile()).toMatchObject({ rating: 784, solved: 0, failed: 1 });
  });

  test('a puzzle that was counted in another tab is not counted again', async () => {
    const made = await solving(serve(puzzle('a')));
    const elsewhere = { ...DEFAULT_PUZZLE_PROFILE, rating: 1000, solved: 9 };
    await db.puzzles.saveProfile(elsewhere);
    await db.puzzles.putAttempt({ puzzleId: 'a', solved: true, ratingAfter: 1000, at: 1 });
    made.dispatch({ type: 'move', move: WRONG });
    await settle();
    expect(made.getState()).toMatchObject({ change: null, profile: elsewhere });
    expect(await db.puzzles.profile()).toEqual(elsewhere);
  });

  test('is reckoned from what another tab has saved meanwhile', async () => {
    const made = await solving(serve(puzzle('a', 1000)));
    await db.puzzles.saveProfile({ ...DEFAULT_PUZZLE_PROFILE, rating: 1000, solved: 9 });
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(made.getState().profile).toMatchObject({ rating: 1016, solved: 10 });
  });
});

describe('moves', () => {
  test('are reported as they appear on the board, also the ones that play themselves', async () => {
    const onMove = vi.fn();
    const made = await solving(serve(puzzle('a')), { onMove });
    made.dispatch({ type: 'move', move: WRONG });
    made.dispatch({ type: 'retry' });
    made.dispatch({ type: 'move', move: RIGHT });
    expect(onMove.mock.calls.map(([move]) => move.san)).toEqual(['Kh8', 'Ra7', 'Ra8#']);
  });

  test('what means nothing is refused', async () => {
    const made = await opened(serve(puzzle('a')));
    const before = made.getState();
    expect(made.dispatch({ type: 'move', move: RIGHT })).toBe(false);
    expect(made.getState()).toBe(before);
  });
});

describe('the next puzzle', () => {
  test('comes once the puzzle has ended, at the new rating, and is another one', async () => {
    const pick = serve(puzzle('a'), puzzle('b'));
    const made = await solving(pick);
    made.next();
    expect(made.getState().status).toBe('ready');

    made.dispatch({ type: 'move', move: RIGHT });
    // At once: the result is still being saved.
    made.next();
    made.next();
    expect(made.getState()).toMatchObject({ status: 'loading', solver: { puzzle: { id: 'a' } } });
    // The old puzzle is still on the board, and takes no more orders.
    expect(made.dispatch({ type: 'retry' })).toBe(false);
    await settle();
    expect(pick).toHaveBeenCalledTimes(2);
    expect(pick.mock.calls[1][0].rating).toBe(816);
    expect(made.getState()).toMatchObject({
      status: 'ready',
      change: null,
      solver: { phase: 'intro', puzzle: { id: 'b' }, result: null },
    });
  });

  test('when there is none the last one stays on the board', async () => {
    const made = await solving(serve(puzzle('a')));
    made.dispatch({ type: 'move', move: RIGHT });
    made.next();
    await settle();
    expect(made.getState()).toMatchObject({ status: 'empty', solver: { puzzle: { id: 'a' } } });
    expect(keptPuzzle()).toBeNull();
  });
});

describe('coming back to the page', () => {
  const kept: Kept = {
    source: 'mixed',
    puzzle: puzzle('kept'),
    hinted: false,
    result: null,
    end: null,
    isPractice: false,
    change: null,
  };

  test('the puzzle on the board is kept with its hint and its result', async () => {
    const made = await solving(serve(puzzle('a')));
    expect(keptPuzzle()).toMatchObject({ puzzle: { id: 'a' }, hinted: false, result: null });
    made.dispatch({ type: 'hint' });
    expect(keptPuzzle()).toMatchObject({ hinted: true, end: null });
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(keptPuzzle()).toEqual({
      source: 'mixed',
      puzzle: puzzle('a'),
      hinted: true,
      result: { solved: true, hinted: true },
      end: 'solved',
      isPractice: false,
      change: 8,
    });
    made.dispatch({ type: 'retry' });
    made.dispatch({ type: 'step' });
    made.dispatch({ type: 'move', move: RIGHT });
    expect(keptPuzzle()).toMatchObject({ end: 'solved', isPractice: true });
  });

  test('an unfinished puzzle starts again, and a hint is not forgotten', async () => {
    keepPuzzle({ ...kept, hinted: true });
    const pick = serve(puzzle('b'));
    const made = await solving(pick);
    expect(pick).not.toHaveBeenCalled();
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(made.getState()).toMatchObject({ change: 8, solver: { puzzle: { id: 'kept' } } });
  });

  test('a puzzle that has its result is not counted again', async () => {
    await db.puzzles.putAttempt({ puzzleId: 'kept', solved: false, ratingAfter: 784, at: 1 });
    keepPuzzle({ ...kept, result: { solved: false, hinted: false }, change: -16 });
    const made = await solving(serve(puzzle('b')));
    made.dispatch({ type: 'move', move: RIGHT });
    await settle();
    expect(made.getState()).toMatchObject({
      change: -16,
      profile: { rating: 800 },
      solver: { phase: 'solved', puzzle: { id: 'kept' } },
    });
  });

  test('a finished puzzle is there after a reload or "Back", in its last position', async () => {
    keepPuzzle({ ...kept, result: { solved: true, hinted: false }, end: 'solved', change: 16 });
    const made = await opened(serve(puzzle('b')), 'mixed', { hasReturned: () => true });
    const { solver, change } = made.getState();
    expect(solver).toMatchObject({ phase: 'solved', result: { solved: true } });
    expect(positionOf(solver!)).toBe(solver!.solution.at(-1)?.fen);
    expect(change).toBe(16);
    made.dispatch({ type: 'retry' });
    made.dispatch({ type: 'step' });
    expect(positionOf(made.getState().solver!)).toBe(fenToSolve(puzzle('kept')));
  });

  test('a finished puzzle gives way when the page is opened anew', async () => {
    keepPuzzle({ ...kept, result: { solved: true, hinted: false }, end: 'solved', change: 16 });
    const made = await opened(serve(puzzle('b')));
    expect(made.getState().solver?.puzzle.id).toBe('b');
  });

  test.each([
    ['of another theme', { ...kept, source: 'fork' as const }],
    ['that was counted in another tab', { ...kept, puzzle: puzzle('used') }],
    ['that cannot be played', { ...kept, puzzle: { ...puzzle('kept'), moves: ['a1a1', 'b2b2'] } }],
  ])('a puzzle %s is not taken', async (_, stored) => {
    await db.puzzles.putAttempt({ puzzleId: 'used', solved: true, ratingAfter: 800, at: 1 });
    keepPuzzle(stored);
    const made = await opened(serve(puzzle('b')));
    expect(made.getState().solver?.puzzle.id).toBe('b');
  });
});

test('subscribers hear of every change until they leave', async () => {
  const made = trainer(serve(puzzle('a')));
  const listener = vi.fn();
  const stop = made.subscribe(listener);
  made.open('mixed');
  await settle();
  expect(listener).toHaveBeenCalled();
  stop();
  listener.mockClear();
  made.dispatch({ type: 'step' });
  expect(listener).not.toHaveBeenCalled();
});
