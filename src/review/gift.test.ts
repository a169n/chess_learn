// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import { giftOf, sacrificed } from './gift';
import type { PositionEval } from './types';

/** A move and the engine's line behind it, in UCI. */
function played(fen: string, san: string, pv: string) {
  const move = applyMove(fen, san)!;
  const after: PositionEval = {
    fen: move.fen,
    depth: 14,
    lines: [{ score: { type: 'cp', value: 300 }, pv: pv.split(' ') }],
  };
  return [move, after] as const;
}

// Morphy's game at the opera, before 13.Rxd7.
const OPERA = '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13';

describe('what a sacrifice gives up and gets', () => {
  test('a rook for a knight, and a rook comes back', () => {
    const [move, after] = played(OPERA, 'Rxd7', 'd8d7 h1d1 e7e6 b5d7 f6d7 b3e6 f7e6 g5e3');
    expect(giftOf(move, after, null)).toEqual({
      gives: 'r',
      got: 'n',
      gain: { kind: 'winsBack', san: 'Bxd7+', piece: 'r', isMore: false },
    });
  });

  test('checkmate goes before everything else', () => {
    const [move, after] = played(OPERA, 'Rxd7', 'd8d7 h1d1');
    expect(giftOf(move, after, 5)?.gain).toEqual({ kind: 'mate', n: 5 });
    // The side that is mated has given nothing for it.
    expect(giftOf(move, after, -5)?.gain).toEqual({ kind: 'keeps' });
  });

  test('a row of checks', () => {
    // 1.Bxh7+ Kxh7 2.Ng5+ Kg8 3.Qh5, and the king is chased.
    const fen = 'r1bq1rk1/pp1nbppp/2p1p3/3pP3/3P4/2PB1N2/PP3PPP/R2QK2R w KQ - 0 10';
    const [move, after] = played(fen, 'Bxh7+', 'g8h7 f3g5 h7g6 d1d3 f7f5 d3g3');
    expect(giftOf(move, after, null)).toEqual({
      gives: 'b',
      got: 'p',
      gain: { kind: 'checks', sans: ['Ng5+', 'Qd3+'] },
    });
  });

  test('a trade is no sacrifice', () => {
    const fen = '4k3/8/8/3n4/8/2N5/8/3RK3 w - - 0 1';
    const [move, after] = played(fen, 'Nxd5', 'e8d7');
    expect(sacrificed(move, after)).toBeNull();
    expect(giftOf(move, after, null)).toBeNull();
  });
});
