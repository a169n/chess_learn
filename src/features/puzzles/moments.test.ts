import { describe, expect, test } from 'vitest';
import { glancesFor, matedBy, momentOf, pieceOf } from './moments';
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

/** What the last of these events is. */
function moment(...events: SolverEvent[]) {
  const before = events.slice(0, -1).reduce(solve, startPuzzle(PUZZLE));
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

  test('a hint, once', () => {
    expect(moment(step, hint).moment).toEqual({ kind: 'hint', square: 'e2' });
    expect(moment(step, hint, hint).moment).toBeNull();
  });

  test('a move that is taken back and a new try move nothing', () => {
    expect(moment(step, wrong, retry).moment).toBeNull();
    expect(moment(step, first, step, last, retry).moment).toBeNull();
  });
});

test('the piece on the square of a move, and the king it has mated', () => {
  const { after } = moment(step, first, step, last);
  const mate = after.moves.at(-1)!;
  expect(pieceOf(mate)).toBe('wR');
  expect(pieceOf({ ...mate, piece: 'p', promotion: 'n' })).toBe('wN');
  expect(matedBy(mate)).toBe('h8');
  expect(matedBy(after.moves[1])).toBeNull();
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
