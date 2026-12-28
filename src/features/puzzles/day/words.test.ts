import { describe, expect, test } from 'vitest';
import { getDict } from '@/i18n';
import { LOCALES } from '@/i18n/config';
import { dateOf, dayFrom } from '@/lib/days';
import { tieShortWords } from '@/lib/typography';
import type { DayBook, DaySolved } from '@/storage';
import type { Puzzle } from '../puzzleData';
import { type SolverEvent, resumePuzzle, solve, startPuzzle } from '../solver';
import type { TrainerState } from '../trainer';
import { dayText, shareText } from './words';

// Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#.
const PUZZLE: Puzzle = {
  id: 'aaaaa',
  fen: '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1',
  moves: ['g8h8', 'e2e8', 'c8e8', 'e1e8'],
  rating: 800,
  themes: [],
};
const TODAY = '2027-03-10';
const today = dayFrom(TODAY)!;
/** The last `n` days up to `end`, all of them solved. */
const days = (n: number, end = today, how: DaySolved = 'c'): DayBook =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [dateOf(end - i), how]));

const step: SolverEvent = { type: 'step' };
const first: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e8' } };
const last: SolverEvent = { type: 'move', move: { from: 'e1', to: 'e8' } };
const wrong: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e7' } };
const CLEAN: SolverEvent[] = [step, first, step, last];
const HELPED: SolverEvent[] = [step, wrong, { type: 'retry' }, first, step, last];

const STATE: TrainerState = {
  status: 'ready',
  source: 'day',
  game: null,
  date: TODAY,
  isOnTime: true,
  limit: 10,
  solver: null,
  profile: { rating: 800, solved: 2, failed: 0, streak: 0, bestStreak: 0 },
  change: 0,
  noted: null,
};
const solved = (events: SolverEvent[], more: Partial<TrainerState> = {}) => ({
  ...STATE,
  solver: events.reduce(solve, startPuzzle(PUZZLE)),
  ...more,
});
const t = getDict('en');
const said = (state: TrainerState, book: DayBook, now = today) =>
  dayText(state, { t, lang: 'en', days: book, today: now });
/** What Tai says when the last move is played and the day is written down. */
const textOf = (book: DayBook, events = CLEAN) => said(solved(events), book)!;

describe('what is said of the puzzle of the day', () => {
  test('nothing of its own while it is being solved, nor of any other puzzle', () => {
    expect(said(solved([step]), {})).toBeNull();
    expect(said(solved([step, wrong]), {})).toBeNull();
    expect(said(solved(CLEAN, { source: 'mixed' }), {})).toBeNull();
  });

  test('another try is no practice as long as the day is not solved', () => {
    const again: SolverEvent[] = [step, wrong, { type: 'retry' }];
    expect(said(solved(again), {})?.text).toBe('Can you find mate in two?');
    // Once it is, the usual word on practice is true.
    expect(said(solved(again), days(1))).toBeNull();
  });

  test('things are found on the first, third, seventh, 30th and 100th day', () => {
    expect([1, 3, 7, 30, 100].map((n) => textOf(days(n)))).toMatchObject([
      { thing: 'print', text: 'Your first print! The trail begins with it.', tone: 'right' },
      { thing: 'bridle', text: '3 days on the trail! Here is a bridle for you.' },
      { thing: 'shoe', called: { name: 'horseshoe', years: '7 days on the trail' } },
      { thing: 'saddle' },
      { thing: 'yurt' },
    ]);
    expect(textOf(days(4))).not.toHaveProperty('thing');
  });

  test('a thing is found once: on a second trail the days are only counted', () => {
    const book = { ...days(3), ...days(8, today - 10) };
    expect(textOf(book)).not.toHaveProperty('thing');
    expect(textOf(book).text).toContain('3 days on the trail');
  });

  test('other days are not all told the same', () => {
    const texts = [8, 9, 10, 11].map(
      (n) =>
        said({ ...solved(CLEAN), date: dateOf(today + n) }, days(n, today + n), today + n)!.text,
    );
    expect(new Set(texts.map((text) => text.replace(/\d+/, ''))).size).toBe(4);
    for (const [i, text] of texts.entries()) expect(text).toContain(`${8 + i} days on the trail`);
  });

  test('a day of rest, and a new trail after the old one', () => {
    const rested = { ...days(1), ...days(4, today - 2) };
    expect(textOf(rested).text).toBe('Yesterday was a rest. 5 days on the trail!');
    const over = { ...days(1), ...days(12, today - 5) };
    expect(textOf(over).text).toBe('Back on the trail! Your longest one, 12 days, stays yours.');
    const short = { ...days(1), ...days(1, today - 5) };
    expect(textOf(short).text).toBe('Back on the trail! This is its first print.');
  });

  test('with help the day is worth the same, and the heading is honest', () => {
    expect(textOf(days(2, today, 's'), HELPED)).toMatchObject({
      sign: 'right',
      tone: 'right',
      title: t.puzzles.status.solvedLate,
    });
    expect(textOf(days(2, today, 's'), HELPED).text).toContain('2 days on the trail');
    expect(textOf(days(2)).title).toBe(t.puzzles.status.solved);
  });

  test('an earlier puzzle has its print in the calendar', () => {
    const date = dateOf(today - 9);
    const state = solved(CLEAN, { date, isOnTime: false });
    expect(said(state, { ...days(2), [date]: 'l' })?.text.replaceAll('\u00A0', ' ')).toBe(
      'The print for 1 March is in your calendar.',
    );
    // Also one that was solved on its day, long ago.
    expect(said({ ...state, date: dateOf(today - 1) }, days(5))?.text).toContain('9');
  });

  test("yesterday's, solved after midnight: today's is waiting", () => {
    const state = solved(CLEAN, { date: dateOf(today - 1) });
    expect(said(state, days(4, today - 1))?.text).toBe(
      "4 days on the trail. Today's puzzle is waiting too.",
    );
  });

  test('a new rank comes first, and a new level where nothing was found', () => {
    const rank = { profile: { ...STATE.profile!, solved: 5 } };
    expect(said(solved(CLEAN, rank), days(3))).toBeNull();
    const level = { profile: { ...STATE.profile!, solved: 15 } };
    expect(said(solved(CLEAN, level), days(4))).toBeNull();
    expect(said(solved(CLEAN, level), days(3))).toHaveProperty('thing');
  });

  test('the solution alone leads to playing it', () => {
    const solver = resumePuzzle(PUZZLE, {
      hinted: false,
      result: { solved: false, hinted: false },
      end: 'shown',
      isPractice: false,
    });
    expect(said({ ...STATE, solver }, {})?.text).toBe(t.day.status.shown);
    expect(said({ ...STATE, solver }, days(1))).toBeNull();
  });

  test('a file that does not load, and one that is on its way', () => {
    expect(said({ ...STATE, status: 'failed' }, {})).toMatchObject({
      title: t.day.status.unavailable,
      tone: 'wrong',
    });
    expect(said({ ...STATE, status: 'loading' }, {})?.title).toBe(t.day.status.loading);
  });
});

describe('what is sent to a friend', () => {
  test('says what there is to do, and nothing of the solution', () => {
    const { solver } = solved(CLEAN);
    const plain = (text: string) => text.replaceAll('\u00A0', ' ');
    expect(plain(shareText(solver!, { t, lang: 'en', date: TODAY, isClean: true }))).toBe(
      'Daily puzzle, 10 March: White to move, mate in 2. I got it on the first try. Can you?',
    );
    const ru = { t: getDict('ru'), lang: 'ru' as const, date: TODAY, isClean: false };
    expect(plain(shareText(solver!, ru))).toBe(
      'Задача дня, 10 марта: ход белых, мат в 2 хода. Попробуйте и вы!',
    );
  });
});

test('no text that is put together leaves a short word alone at the end of a line', () => {
  for (const lang of LOCALES) {
    const { day } = getDict(lang);
    const { status, things, share, calendar, home } = day;
    const texts = [1, 2, 5, 21].flatMap((n) => [
      ...status.more.map((text) => text(n)),
      ...[status.rested(n), status.again(n), status.waits(n), home.done(n), calendar.best(n)],
      ...Object.values(things).map(({ found }) => found(n)),
      ...[true, false].map((isClean) =>
        share.text({ date: '5\u00A0мая', turn: 'b', mateIn: n, isClean }),
      ),
    ]);
    texts.push(status.print('5\u00A0мая'), home.caption('5\u00A0мая'));
    if (lang !== 'en') for (const text of texts) expect(tieShortWords(text)).toBe(text);
  }
});
