import { describe, expect, test } from 'vitest';
import { feelingAt, glancesFor, momentOf } from './moments';
import type { Puzzle } from './puzzleData';
import { type SolverEvent, resumePuzzle, solve, startPuzzle } from './solver';

// Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#.
const PUZZLE: Puzzle = {
  id: 'aaaaa',
  fen: '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1',
  moves: ['g8h8', 'e2e8', 'c8e8', 'e1e8'],
  rating: 800,
  themes: [],
};
const step: SolverEvent = { type: 'step' };
const first: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e8' } };
const last: SolverEvent = { type: 'move', move: { from: 'e1', to: 'e8' } };
const wrong: SolverEvent = { type: 'move', move: { from: 'e2', to: 'e7' } };
const retry: SolverEvent = { type: 'retry' };
const hint: SolverEvent = { type: 'hint' };
const solution: SolverEvent = { type: 'solution' };

/** One from the learner's own games: there a move can be good and not the best. */
const OWN = { ...PUZZLE, own: { right: [], near: ['e2e7'], rest: [] } } as unknown as Puzzle;

/** What the last of these events is. */
const moment = (...events: SolverEvent[]) => momentIn(PUZZLE, ...events);
function momentIn(puzzle: Puzzle, ...events: SolverEvent[]) {
  const before = events.slice(0, -1).reduce(solve, startPuzzle(puzzle));
  const after = solve(before, events.at(-1)!);
  return { moment: momentOf(before, after), after };
}

describe('momentOf', () => {
  test('another puzzle is new, one that was left at its end is not', () => {
    const start = startPuzzle(PUZZLE);
    expect(momentOf(null, start)).toEqual({ kind: 'new' });
    expect(momentOf(startPuzzle({ ...PUZZLE }), start)).toEqual({ kind: 'new' });
    const result = { solved: true, hinted: false };
    const left = resumePuzzle(PUZZLE, { hinted: false, result, end: 'solved', isPractice: false });
    expect(momentOf(null, left)).toBeNull();
    expect(momentOf(start, null)).toBeNull();
  });

  test.each([
    ['page', [step]],
    ['right', [step, first]],
    ['page', [step, first, step]],
    ['solved', [step, first, step, last]],
    ['wrong', [step, wrong]],
    ['late', [step, wrong, retry, first, step, last]],
    ['page', [step, solution, step]],
  ] as const)('a move: %s', (how, events) => {
    expect(moment(...events).moment).toMatchObject({ kind: 'move', how });
  });

  test('a move that is good and not the best is news, that it goes back is none', () => {
    const { moment: near, after } = momentIn(OWN, step, wrong);
    expect(near).toMatchObject({ kind: 'move', how: 'near' });
    expect(feelingAt(near, after)).toBe('respect');
    expect(glancesFor(near, after).map(({ at }) => at)).toEqual([{ square: 'e7' }, 'words']);
    expect(momentIn(OWN, step, wrong, step).moment).toBeNull();
  });

  test('a hint, once', () => {
    expect(moment(step, hint).moment).toEqual({ kind: 'hint', square: 'e2' });
    expect(moment(step, hint, hint).moment).toBeNull();
  });

  test('a move that is taken back and a new try move nothing', () => {
    expect(moment(step, wrong, retry).moment).toBeNull();
    expect(moment(step, first, step, last, retry).moment).toBeNull();
  });
});

describe('glancesFor', () => {
  const places = (...events: SolverEvent[]) => {
    const { moment: what, after } = moment(...events);
    return glancesFor(what, after).map(({ at }) => (typeof at === 'string' ? at : at.square));
  };
  test("follows the opponent's move, reads, and looks at the board", () => {
    expect(places(step)).toEqual(['g8', 'h8', 'words', 'board']);
  });
  test('looks at the wrong move and then at the learner', () => {
    expect(places(step, wrong)).toEqual(['e7', 'words']);
  });
  test('points at the square of the hint', () => {
    expect(places(step, hint)).toEqual(['e2', 'words', 'board']);
  });
  test('has nothing to look for on the board once the puzzle is solved', () => {
    expect(places(step, first, step, last)).toEqual(['words']);
    expect(glancesFor(null, null)).toEqual([{ at: 'words', after: 0 }]);
  });
});

describe('feelingAt', () => {
  const feeling = (wrongs: number, ...events: SolverEvent[]) => {
    const { moment: what, after } = moment(...events);
    return feelingAt(what, after, wrongs);
  };
  test('a wrong move is not felt the same way twice in a row', () => {
    const felt = [1, 2, 3, 4].map((wrongs) => feeling(wrongs, step, wrong));
    for (let i = 1; i < 4; i++) expect(felt[i]).not.toBe(felt[i - 1]);
  });
  test('Tai thinks along at a hint, nods on the way and is glad at the end', () => {
    expect(feeling(1, step, hint)).toBe('ponder');
    expect(feeling(1, step, first)).toBe('nod');
    expect(['joy', 'respect']).toContain(feeling(1, step, first, step, last));
  });
  test('nothing is felt at a move that plays itself', () => {
    expect(feeling(1, step)).toBeNull();
    expect(feelingAt(null, null)).toBeNull();
  });
});
