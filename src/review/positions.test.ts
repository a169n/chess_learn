// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { outcomeAt, scoreAt, whiteWinAt } from './positions';
import { mate, win } from './testing';

const MATED_WHITE = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
const MATED_BLACK = 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 1 1';
const STALEMATE = '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1';
const BARE_KINGS = '7k/8/6K1/8/8/8/8/8 b - - 0 1';
const OPEN = '4k3/8/8/8/8/8/8/3RK3 w - - 0 1';

describe('outcomeAt', () => {
  test.each([
    [MATED_WHITE, 'black'],
    [MATED_BLACK, 'white'],
    [STALEMATE, 'draw'],
    [BARE_KINGS, 'draw'],
    [OPEN, null],
  ] as const)('%s', (fen, outcome) => {
    expect(outcomeAt(fen)).toBe(outcome);
  });
});

describe('whiteWinAt', () => {
  test('a checkmate counts as a win for the winner, a draw as an equal position', () => {
    const over = (fen: string) => whiteWinAt({ fen, depth: 0, lines: [] });
    expect(over(MATED_WHITE)).toBe(0);
    expect(over(MATED_BLACK)).toBe(100);
    expect(over(STALEMATE)).toBe(50);
    expect(over(BARE_KINGS)).toBe(50);
  });

  test('elsewhere the best line counts', () => {
    const lines = [
      { score: win(70), pv: ['d1d2'] },
      { score: win(60), pv: ['d1d3'] },
    ];
    expect(whiteWinAt({ fen: OPEN, depth: 14, lines })).toBeCloseTo(70, 9);
    expect(whiteWinAt({ fen: OPEN, depth: 14, lines: [{ score: mate(-4), pv: [] }] })).toBe(0);
  });

  test('a position without an evaluation is a mistake of the caller', () => {
    expect(() => whiteWinAt({ fen: OPEN, depth: 0, lines: [] })).toThrow('no evaluation');
  });
});

test('scoreAt: the score for the evaluation bar', () => {
  expect(scoreAt({ fen: OPEN, depth: 14, lines: [{ score: mate(3), pv: [] }] })).toEqual(mate(3));
  expect(scoreAt({ fen: STALEMATE, depth: 0, lines: [] })).toBeNull();
});
