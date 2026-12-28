// The trainer with the puzzle of the day: when a day counts, and what stays as it was.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DEFAULT_PUZZLE_PROFILE, dayBook, db, noteDay, replaceDays } from '@/storage';
import type { Puzzle } from '../puzzleData';
import { type TrainerOptions, createTrainer } from '../trainer';

// 1. … Kh8 and one move, the mate Ra8#.
const puzzle = (date: string): Puzzle => ({
  id: `of-${date}`,
  fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1',
  moves: ['g8h8', 'a1a8'],
  rating: 1200,
  themes: ['mateIn1'],
});
const RIGHT = { type: 'move', move: { from: 'a1', to: 'a8' } } as const;
const WRONG = { type: 'move', move: { from: 'a1', to: 'a7' } } as const;
const STEP = { type: 'step' } as const;

const MONDAY = '2026-12-28';
const TUESDAY = '2026-12-29';
/** An hour of a day in December, by the clock of the learner. */
const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).getTime();

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

async function opened(date: string, time = at(28), options: Partial<TrainerOptions> = {}) {
  let now = time;
  const pickDay = vi.fn(async (asked: string) => puzzle(asked));
  const trainer = createTrainer({ pickDay, now: () => now, hasReturned: () => true, ...options });
  trainer.open('day', null, date);
  await settle();
  const setNow = (next: number) => {
    now = next;
  };
  return { trainer, pickDay, setNow };
}
const PROFILE = { ...DEFAULT_PUZZLE_PROFILE, rating: 812, solved: 3, failed: 2, streak: 4 };

beforeEach(async () => {
  sessionStorage.clear();
  localStorage.clear();
  replaceDays({});
  await db.clear();
  await db.puzzles.saveProfile(PROFILE);
});
afterEach(() => vi.restoreAllMocks());

describe('the puzzle of the day', () => {
  test('is that of the date, and solved at once it is a clean day and one solved puzzle', async () => {
    const { trainer, pickDay } = await opened(MONDAY);
    expect(pickDay).toHaveBeenCalledWith(MONDAY);
    expect(trainer.getState()).toMatchObject({ status: 'ready', source: 'day', date: MONDAY });
    trainer.dispatch(STEP);
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 'c' });
    await settle();
    // Neither the rating nor the row of solved puzzles has moved.
    expect(await db.puzzles.profile()).toEqual({ ...PROFILE, solved: 4 });
    expect(await db.puzzles.attempt(`of-${MONDAY}`)).toMatchObject({
      solved: true,
      ratingAfter: 812,
    });
    expect(trainer.getState().profile).toEqual({ ...PROFILE, solved: 4 });
  });

  test('after a wrong move it counts once it is solved, and costs nothing', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch(WRONG);
    expect(dayBook()).toEqual({});
    trainer.dispatch({ type: 'retry' });
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
    await settle();
    expect(await db.puzzles.profile()).toEqual(PROFILE);
    expect(await db.puzzles.attempt(`of-${MONDAY}`)).toMatchObject({ solved: false });
  });

  test('with a hint it is a day too; at the first try also a solved puzzle', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'hint' });
    trainer.dispatch(RIGHT);
    await settle();
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
    expect((await db.puzzles.profile()).solved).toBe(4);
  });

  test('the solution alone is no day; playing it is one', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'solution' });
    trainer.dispatch(STEP);
    expect(trainer.getState().solver?.phase).toBe('shown');
    expect(dayBook()).toEqual({});
    trainer.dispatch({ type: 'retry' });
    trainer.dispatch(STEP);
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
  });

  test('a second time changes nothing', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch(RIGHT);
    trainer.dispatch({ type: 'retry' });
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'hint' });
    trainer.dispatch(RIGHT);
    await settle();
    expect(dayBook()).toEqual({ [MONDAY]: 'c' });
    expect((await db.puzzles.profile()).solved).toBe(4);
  });
});

describe('later than its day', () => {
  test('an earlier puzzle has its print and is no day of the trail', async () => {
    const { trainer } = await opened(MONDAY, at(30));
    expect(trainer.getState().isOnTime).toBe(false);
    trainer.dispatch(STEP);
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 'l' });
  });

  test('begun before midnight it counts for its day, also after a reload', async () => {
    const { trainer, setNow } = await opened(MONDAY, at(28, 23));
    trainer.dispatch(STEP);
    trainer.dispatch(WRONG);
    await settle();
    setNow(at(29, 0));
    const { trainer: again } = await opened(MONDAY, at(29, 0));
    expect(again.getState()).toMatchObject({ isOnTime: true, solver: { isPractice: true } });
    again.dispatch(STEP);
    again.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
  });

  test('but not for longer than a day, and one that was only looked at not at all', async () => {
    // Begun on Monday, and the page was left open until Wednesday.
    const { trainer, setNow } = await opened(MONDAY, at(28, 23));
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'hint' });
    setNow(at(30));
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 'l' });

    // Opened on Tuesday and loaded again on Wednesday.
    await opened(TUESDAY, at(29));
    const { trainer: again } = await opened(TUESDAY, at(30));
    expect(again.getState()).toMatchObject({ isOnTime: false });
    again.dispatch(STEP);
    again.dispatch(RIGHT);
    expect(dayBook()).toMatchObject({ [TUESDAY]: 'l' });
  });

  test('somebody who thinks over midnight has the day', async () => {
    const { trainer, setNow } = await opened(MONDAY, at(28, 23));
    trainer.dispatch(STEP);
    setNow(at(29, 0));
    trainer.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 'c' });
  });

  test('a friend further east has sent it: it is on time where that day comes later', async () => {
    const { trainer } = await opened(TUESDAY, at(28, 20));
    expect(trainer.getState().isOnTime).toBe(true);
  });
});

describe('when it is opened again', () => {
  test('a solved one stands at its end, in another tab too', async () => {
    noteDay(MONDAY, 'c');
    const { trainer } = await opened(MONDAY);
    expect(trainer.getState().solver).toMatchObject({
      phase: 'solved',
      isPractice: false,
      result: { solved: true },
    });
    noteDay(TUESDAY, 's');
    trainer.open('day', null, TUESDAY);
    await settle();
    // "Solved!" here too: how it came to that is known only roughly.
    expect(trainer.getState().solver).toMatchObject({
      phase: 'solved',
      isPractice: false,
      result: { solved: true },
      puzzle: { id: `of-${TUESDAY}` },
    });
  });

  test('one that went wrong is asked again, and is no longer a first try', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch(WRONG);
    await settle();
    sessionStorage.clear();
    const { trainer: other } = await opened(MONDAY);
    expect(other.getState().solver).toMatchObject({ phase: 'intro', result: { solved: false } });
    other.dispatch(STEP);
    other.dispatch(RIGHT);
    await settle();
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
    expect((await db.puzzles.profile()).solved).toBe(3);
  });

  test('a hint is not forgotten by a reload', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'hint' });
    const { trainer: again } = await opened(MONDAY);
    again.dispatch(STEP);
    again.dispatch(RIGHT);
    expect(dayBook()).toEqual({ [MONDAY]: 's' });
  });

  test('that the solution was looked at is known after a reload too', async () => {
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    trainer.dispatch({ type: 'solution' });
    expect(trainer.getState().wasShown).toBe(true);
    const { trainer: again } = await opened(MONDAY);
    expect(again.getState().wasShown).toBe(true);
    again.open('day', null, TUESDAY);
    expect(again.getState().wasShown).toBe(false);
  });

  test('the ordinary puzzle that was on the board is still there afterwards', async () => {
    const other = { ...puzzle('other'), id: 'other' };
    const options = { pick: async () => other, now: () => at(28), hasReturned: () => true };
    const first = createTrainer(options);
    first.open('mixed');
    await settle();
    first.dispatch(STEP);
    first.dispatch({ type: 'hint' });
    const { trainer } = await opened(MONDAY);
    trainer.dispatch(STEP);
    const second = createTrainer({ ...options, pick: async () => puzzle('another') });
    second.open('mixed');
    await settle();
    expect(second.getState().solver).toMatchObject({ puzzle: { id: 'other' }, hinted: true });
  });

  test('another date is another puzzle', async () => {
    const { trainer } = await opened(MONDAY, at(29));
    trainer.open('day', null, TUESDAY);
    await settle();
    expect(trainer.getState()).toMatchObject({
      date: TUESDAY,
      isOnTime: true,
      solver: { puzzle: { id: `of-${TUESDAY}` } },
    });
  });

  test('a file that does not load is asked for again', async () => {
    const pickDay = vi
      .fn(async (date: string) => puzzle(date))
      .mockRejectedValueOnce(new Error('puzzles-unavailable'));
    const { trainer } = await opened(MONDAY, at(28), { pickDay });
    expect(trainer.getState().status).toBe('failed');
    trainer.next();
    await settle();
    expect(trainer.getState()).toMatchObject({ status: 'ready', date: MONDAY });
  });
});
