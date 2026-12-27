import { describe, expect, test } from 'vitest';
import { puzzles as t } from '@/i18n/en/puzzles';
import { puzzles as kk } from '@/i18n/kk/puzzles';
import { puzzles as ru } from '@/i18n/ru/puzzles';
import { tieShortWords } from '@/lib/typography';
import type { Puzzle } from './puzzleData';
import { type SolverEvent, resumePuzzle, solve, startPuzzle } from './solver';
import { earnedChange, moodOf, statusText } from './statusText';
import type { TrainerState } from './trainer';

// Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#.
const PUZZLE: Puzzle = {
  id: 'aaaaa',
  fen: '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1',
  moves: ['g8h8', 'e2e8', 'c8e8', 'e1e8'],
  rating: 800,
  themes: [],
};
const NOTHING: TrainerState = {
  status: 'loading',
  source: 'mixed',
  solver: null,
  profile: null,
  change: null,
};
const step: SolverEvent = { type: 'step' };
const first: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e8' } };
const last: SolverEvent = { type: 'move', move: { from: 'e1', to: 'e8' } };
const wrong: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e7' } };
const retry: SolverEvent = { type: 'retry' };
const solution: SolverEvent = { type: 'solution' };

const after = (...events: SolverEvent[]) =>
  statusText(
    { ...NOTHING, status: 'ready', solver: events.reduce(solve, startPuzzle(PUZZLE)) },
    t.status,
  );

describe('statusText', () => {
  test('says whose move it is', () => {
    expect(after()).toEqual({
      sign: 'b',
      title: 'Black to move',
      text: t.status.watch,
      tone: 'plain',
    });
    expect(after(step)).toEqual({
      sign: 'w',
      title: 'White to move',
      text: 'Can you find mate in two?',
      tone: 'plain',
    });
    expect(after(step, first, step)).toMatchObject({ sign: 'w', text: t.status.goOn });
  });

  test('says what there is to do, in every language', () => {
    const { goal } = t.status;
    expect(goal.mate(1)).toBe('Can you find mate in one?');
    expect(goal.mate(12)).toBe('Can you find mate in 12?');
    expect([1, 2, 5, 11, 21].map((n) => ru.status.goal.mate(n).replaceAll('\u00A0', ' '))).toEqual([
      'Сможете поставить мат в один ход?',
      'Сможете поставить мат в два хода?',
      'Сможете поставить мат в пять ходов?',
      'Сможете поставить мат в 11 ходов?',
      'Сможете поставить мат в 21 ход?',
    ]);
    expect([1, 2, 12].map((n) => kk.status.goal.mate(n).replaceAll('\u00A0', ' '))).toEqual([
      'Бір жүрісте мат қоя аласыз ба?',
      'Екі жүрісте мат қоя аласыз ба?',
      '12 жүрісте мат қоя аласыз ба?',
    ]);
    // What a function puts together keeps its short words tied too.
    for (const text of [ru.status.goal.mate(2), ru.status.hint('e2'), ru.status.levelReached(3)]) {
      expect(tieShortWords(text)).toBe(text);
    }
    const won: Puzzle = {
      ...PUZZLE,
      fen: 'k7/8/8/3r4/8/8/8/K2R4 b - - 0 1',
      moves: ['a8a7', 'd1d5'],
    };
    const solver = solve(startPuzzle(won), step);
    const said = (words: typeof t) =>
      statusText({ ...NOTHING, status: 'ready', solver }, words.status).text;
    expect(said(t)).toBe('Can you find a way to win a rook?');
    expect(said(ru)).toBe('Сможете выиграть ладью?');
    expect(said(kk)).toBe('Қарсыластың турасын ұта аласыз ба?');
  });

  test('an earlier position is called one while the learner is to move', () => {
    const at = (...events: SolverEvent[]) =>
      statusText(
        { ...NOTHING, status: 'ready', solver: events.reduce(solve, startPuzzle(PUZZLE)) },
        t.status,
        PUZZLE.fen,
      );
    // It is Black who is to move there: the bubble speaks of the board the learner sees.
    expect(at(step)).toMatchObject({
      sign: 'b',
      title: 'Black to move',
      text: t.status.lookingBack,
    });
    expect(at(step, wrong)).toMatchObject({ title: 'Not the right move' });
    expect(at(step, first, step, last)).toMatchObject({ title: 'Solved!' });
  });

  test('a new level is told together with the end', () => {
    const solver = [step, first, step, last].reduce(solve, startPuzzle(PUZZLE));
    const profile = { rating: 816, solved: 5, failed: 0, streak: 1, bestStreak: 1 };
    expect(
      statusText({ ...NOTHING, status: 'ready', solver, profile, change: 16 }, t.status),
    ).toMatchObject({ title: 'Solved!', text: 'You have reached level 2!', tone: 'right' });
  });

  test('names the square of a hint', () => {
    expect(after(step, { type: 'hint' })).toMatchObject({
      title: 'White to move',
      text: 'Hint: move the piece on e2.',
    });
  });

  test.each([
    ['a right move', [step, first], 'right', 'Correct!', t.status.reply],
    ['a wrong move', [step, wrong], 'wrong', 'Not the right move', t.status.wrongText],
    ['the end', [step, first, step, last], 'right', 'Solved!', t.status.solvedText],
    [
      'the end after a hint',
      [step, { type: 'hint' }, first, step, last],
      'right',
      'Solved!',
      t.status.solvedWithHint,
    ],
    [
      'the end after a mistake',
      [step, wrong, retry, first, step, last],
      'plain',
      'You found it',
      t.status.solvedLateText,
    ],
    ['the solution', [step, solution], 'plain', 'The solution', t.status.showingText],
    [
      'the end of the solution',
      [solution, step, step, step, step],
      'plain',
      'That was the solution',
      t.status.shownText,
    ],
  ] as [string, SolverEvent[], string, string, string][])('%s', (_, events, tone, title, text) => {
    expect(after(...events)).toMatchObject({ tone, title, text });
  });

  test('another try says once more what there is to do, and that it is for practice', () => {
    const text = 'Can you find mate in two? This is just for practice.';
    expect(after(step, wrong, retry)).toMatchObject({ title: 'White to move', text });
    expect(after(step, wrong, retry, first, step).text).toBe(t.status.goOn);
    const result = { solved: true, hinted: false };
    const solver = resumePuzzle(PUZZLE, {
      hinted: false,
      result,
      end: 'solved',
      isPractice: false,
    });
    const again = [retry, step].reduce(solve, solver);
    expect(statusText({ ...NOTHING, status: 'ready', solver: again }, t.status).text).toBe(text);
  });

  test('a practice try that succeeds is not a solved puzzle once more', () => {
    const found = { sign: 'right', title: t.status.solvedLate, text: t.status.solvedLateText };
    const practised = after(step, first, step, last, retry, step, first, step, last);
    expect(practised).toEqual({ ...found, tone: 'plain' });
  });

  test('what goes before the puzzle: loading, a failure, nothing left', () => {
    expect(statusText(NOTHING, t.status)).toMatchObject({
      sign: 'loading',
      title: 'Choosing a puzzle…',
    });
    expect(statusText({ ...NOTHING, status: 'failed' }, t.status)).toMatchObject({
      tone: 'wrong',
      title: 'The puzzles did not load',
    });
    expect(statusText({ ...NOTHING, status: 'empty' }, t.status)).toMatchObject({
      title: 'No new puzzles here',
    });
  });

  test('while the next puzzle loads the panel still speaks of the last one', () => {
    const solver = [step, first, step, last].reduce(solve, startPuzzle(PUZZLE));
    expect(statusText({ ...NOTHING, solver }, t.status).title).toBe('Solved!');
  });
});

describe('moodOf', () => {
  test.each([
    ['to move', [step], 'thinking'],
    ['right', [step, first], 'pleased'],
    ['wrong', [step, wrong], 'sorry'],
    ['solved', [step, first, step, last], 'pleased'],
    ['solved in practice', [step, wrong, retry, first, step, last], 'pleased'],
    ['the solution', [step, solution], 'thinking'],
  ] as [string, SolverEvent[], string][])('%s: %s', (_, events, mood) => {
    expect(moodOf(after(...events))).toBe(mood);
  });

  test('is sorry when the puzzles did not load', () => {
    expect(moodOf(statusText({ ...NOTHING, status: 'failed' }, t.status))).toBe('sorry');
    expect(moodOf(statusText(NOTHING, t.status))).toBe('thinking');
  });
});

describe('earnedChange', () => {
  const shown = (change: number | null, ...events: SolverEvent[]) =>
    earnedChange({
      ...NOTHING,
      status: 'ready',
      solver: events.reduce(solve, startPuzzle(PUZZLE)),
      change,
    });
  const solved = [step, first, step, last];

  test('is there when the try that earned it ends, or goes wrong', () => {
    expect(shown(16, ...solved)).toBe(16);
    expect(shown(-16, step, wrong)).toBe(-16);
    expect(shown(-16, step, wrong, solution, step, step, step)).toBe(-16);
    expect(shown(0, ...solved)).toBe(0);
  });

  test('is not there before it is reckoned, or while the solution plays', () => {
    expect(shown(null, ...solved)).toBeNull();
    expect(shown(-16, step, wrong, solution)).toBeNull();
    expect(earnedChange(NOTHING)).toBeNull();
  });

  test.each([
    ['solved, then wrong', [...solved, retry, step, wrong]],
    ['solved twice', [...solved, retry, ...solved]],
    ['wrong twice', [step, wrong, retry, wrong]],
    ['wrong, then solved', [step, wrong, retry, first, step, last]],
    ['solved, then the solution', [...solved, retry, solution, step, step, step, step]],
  ] as [string, SolverEvent[]][])('a practice try has none (%s)', (_, events) => {
    expect(shown(16, ...events)).toBeNull();
  });

  test('stays while the next puzzle is picked, and goes when there is none', () => {
    const state = { ...NOTHING, solver: solved.reduce(solve, startPuzzle(PUZZLE)), change: 16 };
    expect(earnedChange({ ...state, status: 'loading' })).toBe(16);
    expect(earnedChange({ ...state, status: 'empty' })).toBeNull();
    expect(earnedChange({ ...state, status: 'failed' })).toBeNull();
  });
});
