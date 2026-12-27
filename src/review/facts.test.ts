// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { factsOf } from './facts';
import { evalsFor, gameOf, mate, win } from './testing';
import type { Fact } from './types';

type Lines = Parameters<typeof evalsFor>[1][number];

/** The facts about the last move of a game, given the engine's lines before and after it. */
function facts(moves: string, fen: string | undefined, before: Lines, after: Lines): Fact[] {
  const game = gameOf(moves, fen);
  const last = game.moves.length - 1;
  const evals = evalsFor(game, { [last]: before, [last + 1]: after });
  return factsOf(game.moves[last], evals[last], evals[last + 1]);
}

describe('mates', () => {
  test('the opponent has a mate after the move', () => {
    expect(
      facts('1. f3 e5 2. g4', undefined, [[win(45), 'e2e4 b8c6']], [[mate(-1), 'd8h4']]),
    ).toEqual([{ kind: 'allows-mate', n: 1 }]);
  });

  test('the same for Black', () => {
    expect(
      facts(
        '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6',
        undefined,
        [[win(48), 'g7g6 h5f3']],
        [[mate(1), 'h5f7']],
      ),
    ).toEqual([{ kind: 'allows-mate', n: 1 }]);
  });

  test('a mate that was there before the move is not allowed by it', () => {
    const line: Lines = [[mate(-3), 'e2e4 b8c6']];
    expect(facts('1. f3 e5 2. g4', undefined, line, [[mate(-1), 'd8h4']])).toEqual([
      { kind: 'better-move', san: 'e4' },
    ]);
  });

  test('the mover had a mate and it is gone; the queen hangs as well', () => {
    expect(
      facts(
        '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Nf3',
        undefined,
        [[mate(1), 'h5f7']],
        [[win(5), 'f6h5 b1c3']],
      ),
    ).toEqual([
      { kind: 'missed-mate', n: 1, san: 'Qxf7#' },
      { kind: 'hangs-piece', piece: 'q', square: 'h5', capturedBy: 'Nxh5', why: 'attacked' },
    ]);
  });

  test('a mate that only takes longer is not missed', () => {
    expect(
      facts(
        '1. Kf2',
        '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
        [[mate(1), 'a1a8']],
        [[mate(2), 'h7h6 a1a8']],
      ),
    ).toEqual([{ kind: 'better-move', san: 'Ra8#' }]);
  });

  test('a mating move that captures is not also a missed capture', () => {
    // Rxa8 is checkmate and takes a rook.
    expect(
      facts(
        '1. Kf2',
        'r5k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
        [[mate(1), 'a1a8']],
        [[win(50), 'h7h6 f2e3 g8h7 e3e4']],
      ),
    ).toEqual([{ kind: 'missed-mate', n: 1, san: 'Rxa8#' }]);
  });

  test('never more than two facts, the first ones of the order', () => {
    // Mate missed, mate allowed, and a rook given away.
    expect(
      facts(
        '1. Kh1',
        'r5k1/5ppp/8/8/8/8/6PP/R5K1 w - - 0 1',
        [[mate(1), 'a1a8']],
        [[mate(-1), 'a8a1']],
      ),
    ).toEqual([
      { kind: 'allows-mate', n: 1 },
      { kind: 'missed-mate', n: 1, san: 'Rxa8#' },
    ]);
  });
});

describe('a piece that is lost', () => {
  const before: Lines = [[win(60), 'e1e2 e8e7']];
  const lost = (moves: string, fen: string, line: string) =>
    facts(moves, fen, before, [[win(30), line]]);

  test('without a defender', () => {
    expect(lost('1. Nd4', '3rk3/8/8/8/8/5N2/8/4K3 w - - 0 1', 'd8d4 e1e2 e8e7 e2e3')).toEqual([
      { kind: 'hangs-piece', piece: 'n', square: 'd4', capturedBy: 'Rxd4' },
    ]);
  });

  test('it need not be the piece that moved: it was under attack before', () => {
    expect(lost('1. Kf1', '3rk3/8/8/8/3N4/8/8/4K3 w - - 0 1', 'd8d4 f1e2 e8e7 e2e3')).toEqual([
      { kind: 'hangs-piece', piece: 'n', square: 'd4', capturedBy: 'Rxd4', why: 'attacked' },
    ]);
  });

  test('or the piece that moved was its defender', () => {
    const fen = '3rk3/8/8/8/3N4/4K3/8/8 w - - 0 1';
    const line = 'd8d4 f2e3 d4d1 e3e2 d1a1';
    expect(facts('1. Kf2', fen, [[win(60), 'e3e4 e8e7']], [[win(30), line]])).toEqual([
      { kind: 'hangs-piece', piece: 'n', square: 'd4', capturedBy: 'Rxd4', why: 'left' },
    ]);
  });

  test('with a defender, to a cheaper piece', () => {
    expect(lost('1. Nd4', '4k3/8/8/4p3/8/2P2N2/8/4K3 w - - 0 1', 'e5d4 c3d4 e8e7 e1e2')).toEqual([
      { kind: 'loses-material', piece: 'n', after: 'exd4' },
    ]);
  });

  test('a rook for a bishop', () => {
    expect(lost('1. Rd4', '4k3/8/8/4b3/8/2P5/8/3RK3 w - - 0 1', 'e5d4 c3d4 e8e7 e1e2')).toEqual([
      { kind: 'loses-material', piece: 'r', after: 'Bxd4' },
    ]);
  });

  test('not when it is won back at once', () => {
    expect(lost('1. Nd4', '3rk3/8/8/8/8/2P2N2/8/4K3 w - - 0 1', 'd8d4 c3d4 e8e7 e1e2')).toEqual([
      { kind: 'better-move', san: 'Ke2' },
    ]);
  });

  test('not when the move itself has taken as much: a trade', () => {
    expect(lost('1. Bxc6', '4k3/1p6/2n5/1B6/8/8/8/4K3 w - - 0 1', 'b7c6 e1e2 e8e7 e2e3')).toEqual([
      { kind: 'better-move', san: 'Ke2' },
    ]);
  });

  test('not when it is won back a move later', () => {
    // Rxd4, then a check that wins the rook on h8.
    expect(lost('1. Nd4', '3rk2r/8/8/8/6Q1/5N2/8/4K3 w - - 0 1', 'd8d4 g4c8 e8e7 c8h8')).toEqual([
      { kind: 'better-move', san: 'Ke2' },
    ]);
  });

  test('not when the line ends before the answer is known', () => {
    expect(lost('1. Nd4', '3rk3/8/8/8/8/5N2/8/4K3 w - - 0 1', 'd8d4')).toEqual([
      { kind: 'better-move', san: 'Ke2' },
    ]);
  });

  test('not a pawn, when the line is too short to say so', () => {
    expect(lost('1. Kf2', '3rk3/8/8/8/3P4/8/8/4K3 w - - 0 1', 'd8d4 f2e3 d4a4 e3e2')).toEqual([
      { kind: 'better-move', san: 'Ke2' },
    ]);
  });

  test('with the second move of the opponent', () => {
    // 5.Nxf7 Qxg2: the queen attacks the rook in the corner.
    expect(
      facts(
        '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7',
        undefined,
        [[win(46), 'c4f7 e8d8 e1g1 g5e5 c2c3 d4e6 d2d3 g7g6']],
        [[win(13), 'g5g2 d2d3 g2h1 e1d2 h1h2 f7h8 d7d5 c4d5']],
      ),
    ).toEqual([{ kind: 'loses-next', piece: 'r', after: 'Qxg2', then: 'Qxh1+' }]);
    // The rook is lost in the best line as well.
    const anyway = 'd2d3 g5g2 h1f1 g2f1';
    expect(
      facts(
        '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7',
        undefined,
        [[win(46), anyway]],
        [[win(13), 'g5g2 d2d3 g2h1 e1d2']],
      ),
    ).toEqual([{ kind: 'better-move', san: 'd3' }]);
  });

  test('a row of captures is counted to its end', () => {
    // Ten plies on, Black takes back on d8: until then the count would be level.
    expect(
      facts(
        '1. Nf3 Na6 2. Nc3 Nf6 3. e4 d5 4. d3 dxe4 5. Ne5 exd3 6. Bg5 Be6 7. Qf3 d2+ 8. Bxd2 Bd5 9. Qxf6',
        undefined,
        [[win(63), 'f3f4 e7e6 f1a6 b7a6 e1c1 c7c6']],
        [[win(11), 'e7f6 d2g5 f6e5 g5d8 a8d8 c3d5 d8d5 c2c3']],
      ),
    ).toEqual([{ kind: 'hangs-piece', piece: 'q', square: 'f6', capturedBy: 'exf6' }]);
  });

  test('a pawn, when it is still gone six plies later', () => {
    const moves = '1. Kf2';
    const fen = '3rk3/8/8/8/3P4/8/8/4K3 w - - 0 1';
    expect(lost(moves, fen, 'd8d4 f2e3 d4a4 e3e2 a4a3 e2e1')).toEqual([
      { kind: 'hangs-piece', piece: 'p', square: 'd4', capturedBy: 'Rxd4', why: 'attacked' },
    ]);
  });
});

describe('a capture that was missed', () => {
  const FREE_KNIGHT = '4k3/7p/8/3n4/8/8/7P/3RK3 w - - 0 1';

  test('the best move takes a piece and stays ahead of the played one', () => {
    expect(
      facts(
        '1. h3',
        FREE_KNIGHT,
        [[win(95), 'd1d5 e8e7 d5a5 e7e6']],
        [[win(70), 'd5f6 e1e2 e8e7 e2e3']],
      ),
    ).toEqual([{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }]);
  });

  test('a piece that is lost is named before it', () => {
    expect(
      facts(
        '1. Kf2 h6',
        'r5k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
        [[win(20), 'a8a1 f2e3 a1b1 e3e4']],
        [[win(97), 'a1a8 g8h7 a8b8 h7g6']],
      ),
    ).toEqual([
      { kind: 'hangs-piece', piece: 'r', square: 'a8', capturedBy: 'Rxa8+', why: 'attacked' },
      { kind: 'missed-capture', piece: 'r', san: 'Rxa1' },
    ]);
  });

  test('with the second move of the best line', () => {
    // A fork: Nc7+, and then the rook in the corner.
    expect(
      facts(
        '1. h3',
        'r3k3/8/8/1N6/8/8/7P/4K3 w - - 0 1',
        [[win(80), 'b5c7 e8d7 c7a8 d7c8']],
        [[win(20), 'a8a5 b5c3 e8e7 e1e2']],
      ),
    ).toEqual([{ kind: 'missed-win', piece: 'r', san: 'Nc7+', then: 'Nxa8' }]);
  });

  test('not when the piece is only traded', () => {
    expect(
      facts(
        '1. h3',
        '4k3/7p/4p3/3r4/8/8/7P/3RK3 w - - 0 1',
        [[win(60), 'd1d5 e6d5 e1e2 e8e7']],
        [[win(48), 'd5d1 e1d1 e8e7 d1d2']],
      ),
    ).toEqual([{ kind: 'better-move', san: 'Rxd5' }]);
  });

  test('not when the played move loses material but the capture wins none', () => {
    // Rxd5 is a trade. After Rd4 the rook is simply lost.
    expect(
      facts(
        '1. Rd4',
        '4k3/7p/4p3/3r4/8/8/7P/3RK3 w - - 0 1',
        [[win(60), 'd1d5 e6d5 e1e2 e8e7']],
        [[win(10), 'd5d4 e1e2 e8e7 e2e3']],
      ),
    ).toEqual([{ kind: 'hangs-piece', piece: 'r', square: 'd4', capturedBy: 'Rxd4' }]);
  });

  test('not when the played move wins as much', () => {
    expect(
      facts(
        '1. Nxf5',
        '4k3/7p/8/3n1b2/8/6N1/7P/3RK3 w - - 0 1',
        [[win(95), 'd1d5 f5e6 d5a5 e6h3']],
        [[win(85), 'd5f6 e1e2 e8f7 e2e3']],
      ),
    ).toEqual([{ kind: 'better-move', san: 'Rxd5' }]);
  });

  test('not when the played move takes the same piece with the wrong one', () => {
    // 6.Qxe4 takes the knight and loses the queen; 6.dxe4 just wins the knight.
    expect(
      facts(
        '1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nxe4 4. d3 d5 5. Qe2 Be7 6. Qxe4',
        undefined,
        [[win(90), 'd3e4 e8g8 e4d5 e7f6']],
        [[win(10), 'd5e4 d3e4 e8g8 b1c3']],
      ),
    ).toEqual([{ kind: 'loses-material', piece: 'q', after: 'dxe4' }]);
  });

  test('not when the played move takes it and promotes to the wrong piece', () => {
    expect(
      facts(
        '1. e4 d5 2. exd5 c6 3. dxc6 Nf6 4. cxb7 Nbd7 5. bxa8=N',
        undefined,
        [[win(99), 'b7a8q e7e6 g1f3 f8d6']],
        [[win(90), 'e7e6 g1f3 f8d6 d2d4']],
      ),
    ).toEqual([{ kind: 'better-move', san: 'bxa8=Q' }]);
  });

  test('not when a line is too short to tell', () => {
    expect(facts('1. h3', FREE_KNIGHT, [[win(95), 'd1d5']], [[win(70), 'd5f6 e1e2 e8e7']])).toEqual(
      [{ kind: 'better-move', san: 'Rxd5' }],
    );
  });
});

test('there is nothing to say against the best move', () => {
  expect(
    facts('1. f3 e5 2. g4', undefined, [[win(45), 'g2g4 d8h4']], [[mate(-1), 'd8h4']]),
  ).toEqual([]);
});

describe('what the line wins later', () => {
  test('material that the opponent wins move by move, named where it is won', () => {
    // The knight for the bishop is a trade: the pawn on a5 is what is won.
    expect(
      facts(
        '1. a5',
        'r2qk2r/1b1p2p1/1pnPpp1p/2p1P1b1/Pp3n2/3B1N2/1BPN1PP1/R2Q1K1R w kq - 2 20',
        [[win(32), 'f3g5 f6g5 d3e4 c8a6']],
        [[win(20), 'f4d3 c2d3 c6a5 d2e4 b7e4 d3e4 e8g8 f3g5 f6g5']],
      ),
    ).toEqual([{ kind: 'loses-later', piece: 'p', n: 2, line: ['Nxd3', 'cxd3', 'Nxa5'] }]);
  });

  test('not a piece that could simply have gone away', () => {
    // Nb5 attacks the rook on a7, which can go to a6.
    expect(
      facts(
        '1... Ra7',
        'rnbq1k1r/1p3p2/3Np1p1/p2nP2p/P2p3P/3P2P1/1PP2PB1/R1Q1K2R b KQ - 0 16',
        [[win(14), 'b8c6 f2f4 c6e7 c2c4']],
        [[win(27), 'd6b5 b8c6 b5a7 c6a7 c1g5 d8c7 e1g1 a7c6']],
      ).map(({ kind }) => kind),
    ).toEqual(['better-move']);
  });

  test('not a piece that goes to its end by itself', () => {
    // 2...Qf4+ gives the queen away. It is not what 1...Ng3 has lost.
    expect(
      facts(
        '1... Ng3',
        '3Q4/6pk/1p6/p3p1pn/2N1P2q/1PP5/P1B3P1/5RK1 b - - 0 25',
        [[win(91), 'b6b5 c4e3 h5f4 d8d2']],
        [[win(98), 'f1f8 g3e2 g1f1 h4f4 f8f4 e2g3 f1e1 g5f4 c4e5']],
      ).map(({ kind }) => kind),
    ).toEqual(['better-move']);
  });

  test('the piece that wins it attacks the king and a rook: a fork', () => {
    expect(
      facts(
        '1... Ke8',
        'r1bk1b1r/1p2p3/p1n1N1p1/3p2B1/3p4/P4P1n/1PPK2PR/R1Q2BN1 b - - 1 16',
        [[win(92), 'c8e6 h1h3 e6h3 g1h3']],
        [[win(98), 'e6c7 e8f7 c7a8 h8h5 g1h3 c8h3 a8b6 h5g5']],
      ),
    ).toEqual([{ kind: 'loses-next', piece: 'r', after: 'Nc7+', then: 'Nxa8', isFork: true }]);
  });

  test('not a queen that is taken back at once', () => {
    // 1.Nxb7+ Kc7 2.Qf3 Qxf3 3.Nxf3 Kxb7: the queens are traded, and the knight is lost.
    expect(
      facts(
        '1. Nxb7+',
        'r2k1b1r/1p1b2pp/3N4/p1PpP1p1/1n1PQ2P/6q1/PP1KB3/R5N1 w - - 1 24',
        [[win(24), 'e4f3 g3f3 g1f3 f8e7 f3g5 d8c7']],
        [[win(17), 'd8c7 e4f3 g3f3 g1f3 c7b7 e5e6 d7e6 f3g5 e6d7 g5f7']],
      ).map((fact) => ('piece' in fact ? fact.piece : null)),
    ).not.toContain('q');
  });

  test('a pawn that becomes a queen', () => {
    expect(
      facts(
        '1. Ke2',
        '8/2k5/7p/7P/pP4P1/8/8/4K3 w - - 0 44',
        [[win(90), 'e1d2 c7d6 d2c3 a4a3 c3b3 d6e7 b3a3']],
        [[win(10), 'a4a3 b4b5 a3a2 b5b6 c7b6 g4g5 a2a1q g5h6']],
      ),
    ).toEqual([{ kind: 'lets-through', square: 'a4' }]);
    expect(
      facts(
        '1... Kc8',
        '8/2k5/7p/7P/pP4P1/8/4K3/8 b - - 1 44',
        [[win(10), 'a4a3 b4b5 a3a2 b5b6 c7b6 g4g5 a2a1q g5h6']],
        [[win(91), 'e2d2 c8d7 d2c3 d7d6 c3b2 a4a3 b2a3 d6e5']],
      ),
    ).toEqual([{ kind: 'missed-promotion', square: 'a4', san: 'a3' }]);
  });

  test('a trade that brings a pawn is not a piece that was missed', () => {
    expect(
      facts(
        '1... Be7',
        'rn1qkbnr/p4ppp/Bp2p3/2pp4/3PP3/2P5/PP2NPPP/RNBQ1RK1 b kq - 2 8',
        [[win(12), 'b8a6 d1a4 d8d7 a4a6 d5e4 a2a4']],
        [[win(5), 'a6b7 b8d7 b7a8 d8a8 e4e5 c5d4 c3d4 h7h5']],
      ).map(({ kind }) => kind),
    ).not.toContain('missed-capture');
  });

  test('not a rook that the played move has taken', () => {
    // 1...Bc3+ first, and then the rook: in the game it was taken at once.
    expect(
      facts(
        '1... Rxa7',
        'r5kr/R7/1p2N3/p3p2p/3bB1PP/4P3/5P2/4K1R1 b - - 1 33',
        [[win(59), 'd4c3 e1e2 a8a7 g1c1 g8f7 e6g5 f7e7 c1c3']],
        [[win(77), 'e3d4 g8f7 d4d5 h5g4 g1g4 h8g8 e6g5 f7e7']],
      ).map(({ kind }) => kind),
    ).toEqual(['better-move']);
  });
});
