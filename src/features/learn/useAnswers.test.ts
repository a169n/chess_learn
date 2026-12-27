import { expect, it } from 'vitest';
import type { StepState } from './player';
import { answerOf } from './useAnswers';

const MATE = '4R2k/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1';
const step = (patch: Partial<StepState>): StepState =>
  ({
    fen: MATE,
    phase: 'ready',
    mark: null,
    said: 0,
    picked: [],
    wrongSquares: [],
    ...(patch as object),
  }) as unknown as StepState;

it('a right move lights its square and, where it mates, tips the king', () => {
  const after = step({ phase: 'solved', mark: { square: 'e8', tone: 'correct' }, said: 1 });
  expect(answerOf(step({}), after)).toEqual({
    squares: ['e8'],
    by: { square: 'e8', piece: 'wR' },
    isWrong: false,
    mated: 'h8',
  });
  // The same mark is answered once.
  expect(answerOf(after, { ...after })).toBeNull();
});

it('a wrong move shakes the piece that made it', () => {
  const after = step({ phase: 'returning', mark: { square: 'e8', tone: 'wrong' }, said: 1 });
  expect(answerOf(step({}), after)).toEqual({
    squares: ['e8'],
    by: { square: 'e8', piece: 'wR' },
    isWrong: true,
    mated: null,
  });
});

it('of the squares that were asked for the right ones light up, or the wrong ones', () => {
  const picked = step({ picked: ['a1', 'b2'] });
  expect(answerOf(picked, { ...picked, phase: 'solved', said: 1 })?.squares).toEqual(['a1', 'b2']);
  expect(answerOf(picked, { ...picked, wrongSquares: ['b2'], said: 1 })?.squares).toEqual(['b2']);
});

it('a square that is only marked, and a hint, move nothing', () => {
  expect(answerOf(step({}), step({ picked: ['a1'] }))).toBeNull();
  expect(answerOf(step({}), step({ said: 1 }))).toBeNull();
});
