// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import { exchangeGain, givenUp, playLine } from './lines';

const played = (fen: string, move: string) => {
  const result = applyMove(fen, move);
  if (!result) throw new Error(`illegal: ${move}`);
  return result;
};

describe('playLine', () => {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  test('plays the moves of a line, up to the number asked for', () => {
    const line = playLine(START, ['e2e4', 'e7e5', 'g1f3'], 2);
    expect(line.map((move) => move.san)).toEqual(['e4', 'e5']);
  });

  test('stops at a move that cannot be played', () => {
    expect(playLine(START, ['e2e4', 'e2e4', 'g1f3'], 6).map((move) => move.san)).toEqual(['e4']);
    expect(playLine(START, [], 6)).toEqual([]);
  });
});

describe('exchangeGain: what the side to move wins by capturing on a square', () => {
  test.each([
    ['an undefended knight', '4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1', 'd5', 3],
    [
      'a knight defended by a pawn, attacked by a rook',
      '4k3/8/4p3/3n4/8/8/8/3RK3 w - - 0 1',
      'd5',
      0,
    ],
    [
      'a knight defended by a pawn, attacked by a pawn',
      '4k3/8/4p3/3n4/4P3/8/8/4K3 w - - 0 1',
      'd5',
      2,
    ],
    ['a rook for a bishop', '4k3/8/4p3/3r4/8/1B6/8/4K3 w - - 0 1', 'd5', 2],
    ['the cheapest attacker goes first', '4k3/8/4p3/3n4/4P3/8/8/3QK3 w - - 0 1', 'd5', 3],
    ['a king takes what is undefended', '4k3/8/8/8/8/8/3n4/4K3 w - - 0 1', 'd2', 3],
    ['a king cannot take what is defended', '3rk3/8/8/8/8/8/3n4/4K3 w - - 0 1', 'd2', 0],
    ['a pinned piece does not capture', '4r1k1/8/8/8/2n5/8/4B3/4K3 w - - 0 1', 'c4', 0],
    ['an empty square', '4k3/8/8/8/8/8/8/3RK3 w - - 0 1', 'd5', 0],
    ['a piece of its own', '4k3/8/8/3N4/8/8/8/3RK3 w - - 0 1', 'd5', 0],
  ] as const)('%s', (_name, fen, square, gain) => {
    expect(exchangeGain(fen, square)).toBe(gain);
  });
});

describe('givenUp: what a side has lost in a row of moves, less what it has taken', () => {
  test('counts both sides captures', () => {
    const fen = '3rk3/8/8/3n4/8/8/8/3QK3 w - - 0 1';
    const line = playLine(fen, ['d1d5', 'd8d5'], 2);
    expect(givenUp(line, 'w')).toBe(6);
    expect(givenUp(line, 'b')).toBe(-6);
  });

  test('a pawn a side promotes counts for it; one the opponent promotes is not given up', () => {
    const fen = '4k3/P7/8/8/8/8/7p/4K3 w - - 0 1';
    const first = played(fen, 'a8=Q+');
    expect(givenUp([first], 'w')).toBe(-8);
    expect(givenUp([first], 'b')).toBe(0);
  });

  test('a queen that the opponent has just made and loses again was a pawn', () => {
    const line = playLine('4k3/8/8/8/8/8/7p/R3K3 w - - 0 1', ['e1e2', 'h2h1q', 'a1h1'], 3);
    expect(givenUp(line, 'w')).toBe(-1);
    expect(givenUp(line, 'b')).toBe(1);
  });
});
