import { describe, expect, test } from 'vitest';
import { puzzles as t } from '@/i18n/en/puzzles';
import type { Puzzle } from './puzzleData';
import { type SolverEvent, resumePuzzle, solve, startPuzzle } from './solver';
import { statusText } from './statusText';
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
      text: t.status.find,
      tone: 'plain',
    });
    expect(after(step, first, step)).toMatchObject({ sign: 'w', text: t.status.goOn });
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

  test('a puzzle that has been counted is for practice', () => {
    expect(after(step, wrong, retry)).toMatchObject({
      title: 'White to move',
      text: t.status.practice,
    });
    const result = { solved: true, hinted: false };
    const solver = resumePuzzle(PUZZLE, { hinted: false, result, end: 'solved' });
    const again = [retry, step].reduce(solve, solver);
    expect(statusText({ ...NOTHING, status: 'ready', solver: again }, t.status).text).toBe(
      t.status.practice,
    );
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
