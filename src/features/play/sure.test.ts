import { describe, expect, test } from 'vitest';
import { applyMove, START_FEN } from '@/chess';
import type { Danger } from '@/review/dangers';
import { ANIMATION_MS } from '@/storage';
import {
  PATIENCE,
  answered,
  countsOf,
  destsWhileAsked,
  insteadOf,
  isSecond,
  keptOf,
  landingAfter,
  mayAsk,
  nextWay,
  readAsked,
  readOpen,
  takenBack,
  turnOf,
  type Asked,
  type Place,
} from './sure';

const danger = (more: Partial<Danger> = {}): Danger => ({
  kind: 'piece',
  piece: 'n',
  square: 'e5',
  moves: ['d6e5'],
  by: 'p',
  isCheck: false,
  mateIn: 0,
  isMoved: true,
  loss: 'free',
  took: null,
  other: null,
  ...more,
});
const at = (ply: number, uci = 'f3e5', fen = `position ${ply}`): Place => ({ ply, uci, fen });
/** Another danger each time, so that only the rule that is tested says no. */
const dangers = (count: number, back: boolean, from = 1): Asked[] =>
  Array.from({ length: count }, (_, index) =>
    answered(at(from + index * 10), danger({ square: `a${index + 1}` }), back),
  );

describe('how often Tai asks', () => {
  test('five times a game, and then no more', () => {
    expect(mayAsk(dangers(4, true), at(99), danger())).toBe(true);
    expect(mayAsk(dangers(5, true), at(99), danger())).toBe(false);
    expect(mayAsk(dangers(5, true), at(99), danger({ kind: 'mate', piece: 'k' }))).toBe(false);
  });

  test('twice at most in one position', () => {
    const [first, second, third] = ['f3e5', 'f3d4', 'f3g5'].map((uci) => at(9, uci));
    const once = [answered(first, danger(), true)];
    expect(mayAsk(once, second, danger({ square: 'd4' }))).toBe(true);
    const twice = [...once, answered(second, danger({ square: 'd4' }), true)];
    expect(mayAsk(twice, third, danger({ square: 'g5' }))).toBe(false);
    // The same number of the move, in another position.
    expect(mayAsk(twice, at(9, 'f3g5', 'another'), danger({ square: 'g5' }))).toBe(true);
  });

  test('never about the same move in the same position', () => {
    const taken = [answered(at(9), danger(), true)];
    expect(mayAsk(taken, at(9), danger({ kind: 'mate', piece: 'k' }))).toBe(false);
  });

  test('after "Keep it" two moves of peace, unless something dearer is at stake', () => {
    const kept = [answered(at(9), danger(), false)];
    const rook = danger({ piece: 'r', square: 'a1' });
    const bishop = danger({ piece: 'b', square: 'c4' });
    expect(mayAsk(kept, at(11), bishop)).toBe(false);
    expect(mayAsk(kept, at(13), bishop)).toBe(false);
    expect(mayAsk(kept, at(15), bishop)).toBe(true);
    expect(mayAsk(kept, at(11), rook)).toBe(true);
    // After a move that was taken back there is no such peace.
    expect(mayAsk([answered(at(9), danger(), true)], at(11), bishop)).toBe(true);
  });

  test('never again about a danger that was left once', () => {
    const kept = [answered(at(9), danger(), false)];
    expect(mayAsk(kept, at(29), danger())).toBe(false);
    // The same knight, attacked by something else, is another danger.
    expect(mayAsk(kept, at(29), danger({ moves: ['e8e5'], by: 'r' }))).toBe(true);
    const mate = (move: string) =>
      danger({ kind: 'mate', piece: 'k', square: null, moves: [move] });
    const left = [answered(at(9), mate('d8h4'), false)];
    expect(mayAsk(left, at(29), mate('d8h4'))).toBe(false);
    expect(mayAsk(left, at(29), mate('a8a1'))).toBe(true);
  });

  test('the second question in a position comes after one that was taken back there', () => {
    const asked = [answered(at(9), danger(), true), answered(at(19), danger(), false)];
    expect([9, 19, 29].map((ply) => isSecond(asked, `position ${ply}`))).toEqual([
      true,
      false,
      false,
    ]);
  });
});

test('a move that was left and is taken back later counts as taken back', () => {
  const asked = [answered(at(9), danger(), false), answered(at(19), danger(), false)];
  expect(takenBack(asked, at(9)).map(({ back }) => back)).toEqual([true, false]);
  // Any other move changes nothing.
  expect(takenBack(asked, at(9, 'a2a3'))).toBe(asked);
});

test('questions of one kind are counted, for their sentences to take turns', () => {
  const asked = [
    answered(at(9), danger(), true),
    answered(at(19), danger({ loss: 'cheaper' }), true),
    answered(at(29), danger(), false),
  ];
  expect(turnOf(asked, danger())).toBe(2);
  expect(turnOf(asked, danger({ loss: 'cheaper' }))).toBe(1);
  expect(turnOf(asked, danger({ kind: 'mate', loss: null }))).toBe(0);
});

test('the question comes after the slide of the piece, however slow that is', () => {
  for (const slide of Object.values(ANIMATION_MS)) {
    expect(landingAfter(slide)).toBeGreaterThan(slide);
    expect(landingAfter(slide)).toBeLessThan(PATIENCE);
  }
});

test('no question begins as the one before it', () => {
  const ways = ['Sure? One.', 'Wait. Two.', 'Really? Three.'];
  expect([0, 1, 2, 3].map((count) => nextWay(ways, count, null))).toEqual([0, 1, 2, 0]);
  expect(nextWay(ways, 0, 'Sure? Something else.')).toBe(1);
  expect(nextWay(ways, 1, 'Wait. And so on.')).toBe(2);
  expect(nextWay(['Sure? One.'], 4, 'Sure? One.')).toBe(0);
});

describe('the pieces while the question is open', () => {
  const E4 = applyMove(START_FEN, 'e4')!;

  test('the piece goes back or elsewhere, and every other one can move', () => {
    const dests = destsWhileAsked(START_FEN, E4);
    expect(dests.get('e4')).toEqual(['e2', 'e3']);
    expect(dests.has('e2')).toBe(false);
    expect(dests.get('g1')).toEqual(expect.arrayContaining(['f3', 'h3']));

    expect(insteadOf(START_FEN, E4, { from: 'e4', to: 'e2' })).toBeNull();
    expect(insteadOf(START_FEN, E4, { from: 'e4', to: 'e3' })).toEqual({ from: 'e2', to: 'e3' });
    expect(insteadOf(START_FEN, E4, { from: 'g1', to: 'f3' })).toEqual({ from: 'g1', to: 'f3' });
  });

  test('no other piece goes to where it stands: a press there picks it up', () => {
    const before = '4k3/8/8/3p4/4P3/2N5/8/4K3 w - - 0 1';
    const taken = applyMove(before, 'Nxd5')!;
    expect(destsWhileAsked(before, taken).get('e4')).toEqual(['e5']);
  });

  test('what a pawn has become only goes back, and so does a king that has castled', () => {
    const promoting = '3r2k1/2P5/8/8/8/8/8/4K3 w - - 0 1';
    const promoted = applyMove(promoting, 'c8=Q')!;
    expect(destsWhileAsked(promoting, promoted).get('c8')).toEqual(['c7']);

    const castling = '4k3/8/8/8/8/5N2/8/4K2R w K - 0 1';
    const castled = applyMove(castling, 'O-O')!;
    const dests = destsWhileAsked(castling, castled);
    expect(dests.get('g1')).toEqual(['e1']);
    expect(dests.get('f3')).not.toContain('g1');
  });
});

describe('what is kept', () => {
  const asked = [
    answered(at(9), danger(), true),
    answered(at(19), danger({ square: 'a1' }), false),
  ];

  test('comes back as it was written, and what is none is left out', () => {
    expect(readAsked(JSON.parse(JSON.stringify(asked)))).toEqual(asked);
    expect(readAsked([...asked, null, 7, { ...asked[0], kind: 'flood' }])).toEqual(asked);
    expect(readAsked(undefined)).toEqual([]);
  });

  test('an open question comes back, and one that cannot be told does not', () => {
    const open = { danger: danger(), way: 1 };
    expect(readOpen(JSON.parse(JSON.stringify(open)))).toEqual(open);
    for (const broken of [
      undefined,
      null,
      {},
      { danger: danger(), way: 'x' },
      { danger: danger({ moves: [] }), way: 0 },
      { danger: danger({ by: null }), way: 0 },
      { danger: danger({ loss: 'little' }), way: 0 },
      { danger: { ...danger(), square: 'z9' }, way: 0 },
    ]) {
      expect(readOpen(broken)).toBeNull();
    }
  });

  test('a finished game keeps the moves and the numbers', () => {
    expect(keptOf(asked)).toEqual([
      { ply: 9, uci: 'f3e5', kind: 'piece', back: true },
      { ply: 19, uci: 'f3e5', kind: 'piece', back: false },
    ]);
    expect(countsOf(asked)).toEqual({ asked: 2, back: 1 });
  });
});
