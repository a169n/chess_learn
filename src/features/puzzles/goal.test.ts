import { describe, expect, test } from 'vitest';
import { type Goal, goalOf } from './goal';
import { startPuzzle } from './solver';

/** The goal of a puzzle that begins with a move of Black's unless the position says otherwise. */
function goal(fen: string, moves: string): Goal {
  const themes: [] = [];
  return goalOf(
    startPuzzle({ id: 'x', fen, moves: moves.split(' '), rating: 800, themes }).solution,
  );
}

describe('goalOf: mate', () => {
  test('counts the moves of the learner alone', () => {
    expect(goal('6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', 'g8h8 a1a8')).toEqual({
      kind: 'mate',
      moves: 1,
    });
    expect(goal('2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1', 'g8h8 e2e8 c8e8 e1e8')).toEqual({
      kind: 'mate',
      moves: 2,
    });
  });

  test('comes before the material that is won on the way', () => {
    // Rxa8 takes a rook and mates.
    expect(goal('r6k/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', 'h8g8 a1a8')).toEqual({
      kind: 'mate',
      moves: 1,
    });
  });
});

describe('goalOf: material', () => {
  test.each([
    ['a queen', 'k7/8/8/3q4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5', 'q'],
    ['a rook', 'k7/8/8/3r4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5', 'r'],
    ['a bishop', 'k7/8/8/3b4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5', 'b'],
    ['a knight', 'k7/8/8/3n4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5', 'n'],
    ['a pawn', 'k7/8/8/3p4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5', 'p'],
  ])('%s that is simply taken', (_, fen, moves, piece) => {
    expect(goal(fen, moves)).toEqual({ kind: 'win', piece });
  });

  test('for Black as for White', () => {
    expect(goal('K7/8/8/3R4/8/8/8/k2r4 w - - 0 1', 'a8a7 d1d5')).toEqual({
      kind: 'win',
      piece: 'r',
    });
  });

  test('what the opponent takes first is no loss: the position to solve is the measure', () => {
    // 1. … Rxd4 2. Rxd4: the knight was gone before the learner began.
    expect(goal('k7/8/8/3r4/3N4/8/8/K2R4 b - - 0 1', 'd5d4 d1d4')).toEqual({
      kind: 'win',
      piece: 'r',
    });
  });

  test('a queen for a rook is material, not a queen', () => {
    // 1. … Ka7 2. Rxd5 Rxd5: the queen for the rook, 4 ahead.
    expect(goal('k2r4/8/8/3q4/8/8/8/KR1R4 b - - 0 1', 'a8a7 d1d5 d8d5 b1b2')).toEqual({
      kind: 'material',
    });
  });

  test('names the most valuable piece that the gain pays for', () => {
    // 2. Qxd5 Rxd5 3. Rxd5: queen for queen, and the rook is won.
    expect(goal('k2r4/8/8/3q4/3Q4/8/8/K2R4 b - - 0 1', 'a8b8 d4d5 d8d5 d1d5')).toEqual({
      kind: 'win',
      piece: 'r',
    });
  });

  test('a small piece is not named beside a bigger one that was only partly paid for', () => {
    // Four puzzles of the site. A queen and a pawn for a bishop (4BNde), for two pawns (IrP2p)
    // and for a rook (ZLaeA), and a queen and a bishop for a rook (7zRjZ).
    for (const [fen, moves] of [
      ['5rk1/3q4/5pP1/3ppN2/1p6/3P3K/BPP5/5R2 b - - 0 43', 'f8a8 a2d5 d7d5 f5e7 g8g7 e7d5'],
      [
        '2rr2k1/p2q1p1p/1p2pPp1/4P2P/2pP2P1/5R2/PPQ2B2/6K1 b - - 0 26',
        'd7e8 h5g6 f7g6 f6f7 e8f7 f3f7',
      ],
      ['6r1/p1pk1p1p/1pn1p3/3p4/1P3P2/4PN2/Pq1QbKPP/R6R w - - 0 16', 'd2e2 g8g2 f2g2 b2e2'],
      ['1q1r2k1/R5p1/1P1p1b1p/8/2PNp3/4Q3/5PPP/6K1 b - - 1 28', 'f6d4 e3d4 b8a7 b6a7'],
    ]) {
      expect(goal(fen, moves)).toEqual({ kind: 'material' });
    }
  });

  test('a small piece is named when it is nearly the whole gain', () => {
    // 2. Rxd5 exd5 3. Bxd5 Ka6 4. Bxf7 Ka7 5. Bxh5: a knight and three pawns for the rook.
    const fen = 'k7/5p2/4p3/3n3p/2B5/8/8/K2R4 b - - 0 1';
    expect(goal(fen, 'a8a7 d1d5 e6d5 c4d5 a7a6 d5f7 a6a7 f7h5')).toEqual({
      kind: 'win',
      piece: 'p',
    });
  });

  test('a queen that is traded for a queen does not hide the rook that is won', () => {
    // 2. Qxd5 Rxd5 3. Rxd5 Kc8 4. Rxf5 Kd8 5. Rxh5: a rook, a knight and a pawn.
    const fen = 'k2r4/8/8/3q1n1p/3Q4/8/8/K2R4 b - - 0 1';
    expect(goal(fen, 'a8b8 d4d5 d8d5 d1d5 b8c8 d5f5 c8d8 f5h5')).toEqual({
      kind: 'win',
      piece: 'r',
    });
  });

  test('of a bishop and a knight it names the one that was not traded', () => {
    // 2. Bxd5 exd5 3. Rxg5: bishop for bishop, and the knight is won.
    const fen = 'k7/8/4p3/3b2n1/8/5B2/8/K5R1 b - - 0 1';
    expect(goal(fen, 'a8a7 f3d5 e6d5 g1g5')).toEqual({ kind: 'win', piece: 'n' });
  });
});

describe('goalOf: a pawn that is promoted', () => {
  test('is the goal when nothing was taken', () => {
    expect(goal('8/k3P3/8/8/8/8/8/K7 b - - 0 1', 'a7b7 e7e8q')).toEqual({ kind: 'promote' });
    expect(goal('8/k3P3/8/8/8/8/8/K7 b - - 0 1', 'a7b7 e7e8n')).toEqual({ kind: 'promote' });
  });

  test('is the goal also when a pawn was taken on the way', () => {
    expect(goal('8/k3P3/8/8/3p4/8/8/K2R4 b - - 0 1', 'a7b7 d1d4 b7b6 e7e8q')).toEqual({
      kind: 'promote',
    });
  });

  test('stands behind a piece that is won as well', () => {
    expect(goal('3r4/k3P3/8/8/8/8/8/K7 b - - 0 1', 'a7b7 e7d8q')).toEqual({
      kind: 'win',
      piece: 'r',
    });
  });

  test('is not the goal when the new piece is taken', () => {
    // 2. exd8=Q Rxd8: a pawn for the rook, 4 ahead.
    expect(goal('r2r4/k3P3/8/8/8/8/8/7K b - - 0 1', 'a7b7 e7d8q a8d8 h1h2')).toEqual({
      kind: 'material',
    });
  });

  test('a rook that is given for the rook the pawn takes is not won', () => {
    // 2. Rxb8 Kxb8 3. exd8=Q+: 8 ahead by the promotion alone.
    expect(goal('kr1r4/4P3/8/8/8/8/8/KR6 b - - 0 1', 'd8c8 b1b8 a8b8 e7e8q')).toEqual({
      kind: 'promote',
    });
  });
});

test('goalOf: no material is won', () => {
  expect(goal('k7/8/8/8/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5')).toEqual({ kind: 'best' });
  // An even trade, and a loss.
  expect(goal('k2r4/8/8/3r4/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5 d8d5 a1a2')).toEqual({
    kind: 'best',
  });
  expect(goal('k7/8/4p3/8/8/8/8/K2R4 b - - 0 1', 'a8a7 d1d5 e6d5 a1a2')).toEqual({ kind: 'best' });
});
