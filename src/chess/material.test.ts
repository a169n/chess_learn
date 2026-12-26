import { describe, expect, test } from 'vitest';
import { PIECE_VALUE, materialBalance } from './material';
import { START_FEN } from './rules';

describe('materialBalance', () => {
  test('is zero when both sides have the same pieces', () => {
    expect(materialBalance(START_FEN)).toBe(0);
  });

  test('is 9 for White when the black queen is missing', () => {
    expect(materialBalance('rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(9);
  });

  test('is negative when Black has more', () => {
    expect(materialBalance('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1')).toBe(-5);
  });

  test.each([
    ['P', 1],
    ['N', 3],
    ['B', 3],
    ['R', 5],
    ['Q', 9],
    ['K', 0],
    ['p', -1],
    ['n', -3],
    ['b', -3],
    ['r', -5],
    ['q', -9],
    ['k', 0],
  ])('counts a lone %s as %i', (piece, value) => {
    expect(materialBalance(`8/8/8/8/3${piece}4/8/8/8`)).toBe(value);
  });

  test('adds up every piece on the board', () => {
    // White: rook and pawn (6). Black: bishop and two pawns (5).
    expect(materialBalance('4k3/pp6/8/3b4/8/8/P7/R3K3 w - - 0 1')).toBe(1);
  });

  test('reads a bare placement field and a board without kings', () => {
    expect(materialBalance('8/8/8/8/3R4/8/8/8')).toBe(5);
    expect(materialBalance('8/8/8/8/3R4/8/8/8 w - - 0 1')).toBe(5);
  });

  test('is zero for text that is not a position', () => {
    expect(materialBalance('not a fen')).toBe(0);
    expect(materialBalance('')).toBe(0);
    expect(materialBalance('QQQQ')).toBe(0);
  });
});

describe('PIECE_VALUE', () => {
  test('holds the values the balance is counted with', () => {
    expect(PIECE_VALUE).toEqual({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 });
  });
});
