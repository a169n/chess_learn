// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import { comesLater, deedsOf, laterDeed, playedDeeds } from './deeds';
import { playLine } from './lines';
import type { Deed } from './types';

/** What the best line does and the played one does not. Moves are in SAN. */
function deeds(fen: string, best: string, played: string, before?: [fen: string, move: string]) {
  const line = (moves: string) => playLine(fen, moves.split(' '), 12);
  const previous = before && playLine(before[0], [before[1]], 1)[0];
  return deedsOf(fen, line(best), line(played), previous);
}

type Case = [name: string, fen: string, best: string, played: string, deeds: Deed[]];

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('what the best move does', () => {
  const cases: Case[] = [
    [
      'it develops a piece',
      'r1bqkb1r/pp3p1p/n1pp1np1/8/2PP4/2N2N2/PPQB1PPP/R3KB1R b KQkq - 0 8',
      'Bg7 Be2 O-O h3',
      'Qe7+ Be2 Bg7 O-O',
      [{ kind: 'develops' }],
    ],
    [
      'a pawn in the centre, and the way for a bishop',
      START,
      'e4 e5 Nf3 Nc6',
      'a3 e5 e4 Nf6',
      [{ kind: 'centre' }, { kind: 'opens-way', piece: 'b', square: 'f1' }],
    ],
    [
      'a pawn beside the centre',
      'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2',
      'c4 e6 Nf3 d5',
      'Nh3 d5 g3 c5',
      [{ kind: 'controls', square: 'd5' }],
    ],
    [
      'it castles, and nothing else is said',
      'r1b1kb1r/1pqn1ppp/p1p2n2/3pp3/4P3/PPNB1N1P/1BPP1PP1/R2QK2R w KQkq - 2 9',
      'O-O d4 Ne2 Nc5',
      'Qe2 d4 Nd1 Nc5',
      [{ kind: 'castles' }],
    ],
    [
      'an attacked piece moves away, and attacks',
      'rnbqkb1r/1ppp1ppp/4p3/p4n2/1P2P2P/P7/2PPQPP1/RNB1KBNR b KQkq - 0 5',
      'Nd4 Qd1 axb4 Bb2',
      'Bd6 exf5 Qf6 c3',
      [
        { kind: 'saves', piece: 'n', square: 'f5', how: 'moves' },
        {
          kind: 'attacks',
          targets: [
            { piece: 'q', square: 'e2' },
            { piece: 'p', square: 'c2' },
          ],
        },
      ],
    ],
    [
      'an attacked pawn is defended',
      'rn1q2nr/pp2kppp/3p4/2p5/4P1Q1/2PP4/P1P2PPP/2KR1BNR b - - 2 10',
      'Kf8 Qf4 Nc6 d4',
      'Ke8 Qxg7 Nc6 Ne2',
      [{ kind: 'saves', piece: 'p', square: 'g7', how: 'defends' }],
    ],
    [
      'an attacked queen is saved by taking the attacker, which is no defence',
      'r1b1kbr1/pppp1ppp/n3p3/4n1q1/3P4/2P2N2/PP1NBPPP/R1BQ1RK1 b q - 1 8',
      'Nxf3+ Nxf3 Qe7 Re1',
      'd5 Nxg5 Be7 f4',
      // With a check the threat is only put off: here it is the trade that is certain.
      [{ kind: 'trades', own: 'n', piece: 'n' }, { kind: 'checks' }],
    ],
    [
      'two pieces are attacked at once',
      '4R3/1k3r2/b1nP3p/8/2p3p1/8/2Q2PK1/8 w - - 2 53',
      'Qg6 Rd7 Qb1+ Ka7',
      'Qa2 Kb6 Qb2+ Bb5',
      [
        {
          kind: 'attacks',
          targets: [
            { piece: 'r', square: 'f7' },
            { piece: 'p', square: 'h6' },
          ],
        },
      ],
    ],
    [
      'a trade of pieces of the same worth',
      'r2qk1nr/2p1pp1p/p1np2pb/1p6/3PP1b1/1B2BN2/PPP2PPP/RN1QK2R w KQkq - 2 8',
      'Bxh6 Nxh6 Qd2 Ng8',
      'h3 Bxe3 hxg4 Bh6',
      [{ kind: 'trades', own: 'b', piece: 'b' }],
    ],
    [
      'a pawn is taken',
      '2r5/2k5/1p2p2p/8/1PB5/5P1P/P4b2/2K4R w - - 2 27',
      'Bxe6 Re8 Bd5 Re2',
      'a3 Kb7 Kd2 Rxc4',
      [
        { kind: 'takes', piece: 'p', square: 'e6' },
        { kind: 'attacks', targets: [{ piece: 'r', square: 'c8' }] },
      ],
    ],
    [
      'the same capture with another piece',
      'rnbqk2r/ppp1bppp/8/3pN3/4n3/3P4/PPP1QPPP/RNB1KB1R w KQkq - 2 6',
      'dxe4 O-O exd5 Bf6',
      'Qxe4 dxe4 dxe4 O-O',
      [{ kind: 'other-taker', piece: 'p', isOtherKind: true }],
    ],
    [
      'the same move of a pawn, and another piece in the end',
      'r1bqkb1r/pP1npppp/5n2/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 1 5',
      'bxa8=Q e6 Nf3 Bd6',
      'bxa8=N e6 Nf3 Bd6',
      [{ kind: 'other-promotion', piece: 'q' }],
    ],
    [
      'a pin',
      'r1bqkbnr/ppp2ppp/2np4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',
      'Bb5 Bd7 Nc3 Nf6',
      'Be2 Nf6 Nc3 Be7',
      [{ kind: 'pins', piece: 'n', square: 'c6' }],
    ],
    [
      'the answer to a check',
      '4r3/2pb2k1/2pb4/p4Rp1/PP1P3p/2P5/1B3R1P/4K3 w - - 1 37',
      'Re5 Bxe5 dxe5 Be6',
      'Kf1 Bxf5 Rxf5 Kg6',
      [{ kind: 'answers-check', how: 'cover' }],
    ],
    [
      'a rook on an open file',
      '1r6/2k5/1p5p/8/1PB2b2/P4P1P/8/1K5R b - - 2 30',
      'Re8 Rd1 Re3 Rd3',
      'Bg5 Bd3 Kd6 h4',
      [{ kind: 'rook-to-file', isOpen: true }],
    ],
    [
      'the king goes to the opponent’s passed pawn, not to its own',
      '8/2k5/7p/7P/pP4P1/8/8/4K3 w - - 0 44',
      'Kd2 Kd6 Kc3 a3',
      'Ke2 a3 b5 a2',
      [{ kind: 'nears-pawn', square: 'a4' }],
    ],
    [
      'a passed pawn is stopped',
      '8/7k/p5r1/1p1P4/1Pp1R3/6p1/1P2K3/8 w - - 0 43',
      'Kf1 Kg7 Kg2 Rg5',
      'Re6 g2 Rxg6 Kxg6',
      [{ kind: 'stops-pawn', square: 'g3' }],
    ],
    [
      'a passed pawn is pushed',
      '5bk1/5p2/2q1PP2/2p3p1/2P4P/P5K1/1P6/1R3R2 w - - 0 41',
      'e7 gxh4+ Kg4 Qe4+',
      'hxg5 Qxe6 Rbd1 Bd6+',
      [{ kind: 'pushes-passed', square: 'e7' }],
    ],
    [
      'more squares for a piece',
      'rnbqkbnr/pppppppp/8/8/8/2P5/PP1PPPPP/RNBQKBNR b KQkq - 0 1',
      'Nf6 d4 c5 Nd2',
      'Nh6 Nf3 d5 d4',
      [{ kind: 'frees', piece: 'n', from: 2, to: 5 }],
    ],
    [
      'the check that decides is not possible after it',
      '2qb2k1/pp1r1r1p/n1ppQp1B/5p2/7p/PPNP1N2/R1P2PP1/4R2K b - - 3 21',
      'Be7 Ne2 Nc7 Qxf5',
      'Nc7 Qe8+ Nxe8 Rxe8+ Rf8 Rxf8#',
      [{ kind: 'prevents', san: 'Qe8+' }],
    ],
    [
      'an attacked pawn goes on',
      '2rqk1r1/p4ppb/4p2p/1pPpQ3/P4B2/7P/2P2PP1/R3R1K1 b - - 0 21',
      'b4 Qd4 Qd7 Re2',
      'Qe7 axb5 Qxc5 Ra6',
      [{ kind: 'saves', piece: 'p', square: 'b5', how: 'moves' }],
    ],
  ];
  test.each(cases)('%s', (_name, fen, best, played, expected) => {
    expect(deeds(fen, best, played)).toEqual(expected);
  });

  test('it takes back where the opponent has just taken', () => {
    expect(
      deeds(
        'rnbqkbnr/ppp2ppp/4p3/3P4/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
        'exd5 Nf3 Nf6 Bd3',
        'a6 dxe6 Bxe6 Nf3',
        ['rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3', 'exd5'],
      )[0],
    ).toEqual({ kind: 'takes-back', square: 'd5' });
  });
});

describe('what comes first', () => {
  test('a new queen, also as the better move, and not a pawn it attacks', () => {
    const fen = '3R4/P1p5/2p1b1k1/P5p1/2PP4/2K4p/1B3r1b/8 w - - 0 56';
    expect(deeds(fen, 'a8=Q Rxb2 Qxc6 Kf5', 'Ba1 Rf1 a8=Q Rxa1')).toEqual([
      { kind: 'promotes', piece: 'q' },
    ]);
  });

  test('a piece that is won, before a queen that was attacked by it', () => {
    const fen = '3qk3/8/1B6/8/8/8/8/4K3 b - - 0 1';
    expect(playedDeeds(fen, playLine(fen, ['Qxb6', 'Kd2', 'Ke7'], 12))[0]).toEqual({
      ...{ kind: 'takes', piece: 'b', square: 'b6', isWon: true },
    });
  });

  test('a rook that was given for a knight is taken, but not won for nothing', () => {
    const opera = '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13';
    const given = playLine(opera, ['Rxd7'], 1)[0];
    const line = playLine(given.fen, ['Rxd7', 'Rd1', 'Qe6', 'Bxd7+'], 12);
    const taken = { kind: 'takes', piece: 'r', square: 'd7' };
    expect(playedDeeds(given.fen, line, given)).toContainEqual(taken);
  });

  test('a queen that was put where a rook stood is won, and not only taken back', () => {
    const before = playLine('4k3/8/8/6q1/8/4R3/8/2Q1K3 b - - 0 1', ['Qxe3+'], 1)[0];
    const [first] = playedDeeds(before.fen, playLine(before.fen, ['Qxe3+', 'Kf7'], 12), before);
    expect(first).toEqual({ kind: 'takes', piece: 'q', square: 'e3', isWon: true });
  });

  const first = (fen: string, best: string, played: string) => deeds(fen, best, played)[0];

  test('a queen that is taken, before the pawn that is defended by it', () => {
    expect(
      first(
        '3rk3/1p4b1/1qp1p2r/2n1p1QP/P1N1P1p1/6P1/1p3P2/2R1K2R w - - 0 41',
        'Nxb6 bxc1=Q+ Qxc1 Nd3+ Ke2 Nxc1+ Rxc1',
        'Rb1 Nd3+ Kd1 Qb3+ Kd2 Qxc4',
      ),
    ).toEqual({ kind: 'takes', piece: 'q', square: 'b6', isWon: true });
  });

  test('a trade of queens, before a pawn that is saved', () => {
    expect(
      first(
        'r1b1k2r/ppp2ppp/2n2n2/b2pp3/Q1P5/q1NP1N2/PP1BPPPP/1R2KB1R b Kkq - 7 10',
        'Qxa4 Nxa4 Bxd2+ Nxd2 dxc4 dxc4',
        'Qf8 cxd5 Bxc3 bxc3 Nxd5 Nxe5',
      ),
    ).toEqual({ kind: 'trades', own: 'q', piece: 'q' });
  });

  test('a trade of knights, before the pawn that the knight attacked', () => {
    expect(
      first(
        '6k1/1B3p2/p2b2N1/3Pn1p1/2p3P1/P1P5/4KP2/R1B4r w - - 2 35',
        'Nxe5 Bxe5 d6 Rh6 Be3 Bxd6',
        'Ra2 Rxc1 Nxe5 Bxe5 Bxa6 Rxc3',
      ),
    ).toEqual({ kind: 'trades', own: 'n', piece: 'n' });
  });

  test('but a queen that is saved, before the knight that is taken', () => {
    expect(
      first(
        '1n3k1r/1rq1p3/bp1p1bp1/pN1p2Pp/P6P/1P3Q1B/2P2P2/1RBR2K1 b - - 3 23',
        'Bxb5 axb5 Qc3 Be3 Nd7 gxf6',
        'Rh7 Nxc7 Rxc7 gxf6 Ke8 fxe7',
      ),
    ).toMatchObject({ kind: 'saves', piece: 'q' });
  });

  test('a trade of queens is not the same as the trade of bishops that was played', () => {
    expect(
      first(
        '1nbqk1nr/1p3p1p/r3p1pb/p1p5/P1P1P3/2N4N/1PP2PPP/R1BQ1RK1 b k - 0 9',
        'Qxd1 Rxd1 Bxc1 Raxc1 Nc6 f4',
        'Bxc1 Qxc1 Nc6 Nb5 e5 Qe3',
      ),
    ).toEqual({ kind: 'trades', own: 'q', piece: 'q' });
  });

  test('an attacked piece goes to safety, though a pawn falls elsewhere', () => {
    expect(
      deeds(
        '8/1p2kp1p/3R4/p1p5/P1P1P1rP/1P4P1/1P6/RN4K1 w - - 1 28',
        'Rd3 Rxe4 Nc3 Rd4 Re1+ Kf8',
        'Nd2 Kxd6 Kf2 Rg6 b4 cxb4',
      )[0],
    ).toEqual({ kind: 'saves', piece: 'r', square: 'd6', how: 'moves' });
    expect(
      deeds(
        'rnbqk1nr/p3ppbp/1pp3p1/3p4/2B1P3/N4P2/PPPB2PP/R2QK1NR w KQkq - 2 8',
        'Bb3 Bxb2 Nb5 Bb7 Rb1 Bg7',
        'Nh3 dxc4 Nxc4 Bxh3 gxh3 b5',
      )[0],
    ).toEqual({ kind: 'saves', piece: 'b', square: 'c4', how: 'moves' });
    // That it takes a knight afterwards and is taken back is another matter.
    expect(
      deeds(
        '5k2/1B3p2/p2b4/1p1Pn1p1/2P2N2/P1P3P1/4KP2/R1B4r w - - 0 33',
        'Nd3 bxc4 Nxe5 Bxe5 d6 Rh6',
        'g4 gxf4 cxb5 f3+ Ke3 axb5',
      )[0],
    ).toEqual({ kind: 'saves', piece: 'n', square: 'f4', how: 'moves' });
  });
});

describe('what is not said', () => {
  test('that a pawn is on its way, where it is taken or has taken something', () => {
    const kinds = (fen: string, line: string) =>
      playedDeeds(fen, playLine(fen, line.split(' '), 12)).map(({ kind }) => kind);
    const free = '6k1/8/4P3/8/8/8/8/4K3 w - - 0 40';
    expect(kinds(free, 'e7 Kf7')).toContain('pushes-passed');
    expect(kinds('3b2k1/8/4P3/8/8/8/8/4K3 w - - 0 40', 'e7 Bxe7')).not.toContain('pushes-passed');
    expect(kinds('6k1/3n4/4P3/8/8/8/8/4K3 w - - 0 40', 'exd7 Kf7')).not.toContain('pushes-passed');
  });

  test('that a passed pawn is stopped by a piece that it takes', () => {
    const fen = '3rkb2/1p6/n1p1p2r/4p2P/Ppp1P1pR/3qQ1P1/3N1P2/2RK4 w - - 4 34';
    const line = 'c3 Qxd3 Rxd3 Rc2 Nc5 Kc1';
    expect(deeds(fen, 'Qxd3 cxd3 Nb3 Rd6 Na5 Rd7', `Rh2 ${line}`)).toEqual([
      { kind: 'trades', own: 'q', piece: 'q' },
    ]);
  });

  test('what the played move does as well', () => {
    // Both moves put a pawn in the centre and open the way for a bishop.
    expect(deeds(START, 'e4 e5 Nf3 Nc6', 'e4 e5 Nf3 Nc6')).toEqual([]);
    expect(deeds(START, 'd4 d5 c4 e6', 'e4 e5 Nf3 Nc6')).toEqual([
      { kind: 'opens-way', piece: 'b', square: 'c1' },
    ]);
  });

  test('that a pawn that takes goes to the centre, or that a bishop that is traded is developed', () => {
    const fen = 'rnbqk2r/1p3p2/p3pnpb/2p4p/3pP2P/2NP1NP1/PPP2PB1/R1BQK2R w KQkq - 0 11';
    expect(deeds(fen, 'Bxh6 Rxh6 e5 dxc3', 'e5 Bxc1 Qxc1 dxc3')).toEqual([
      { kind: 'trades', own: 'b', piece: 'b' },
    ]);
  });

  test('that a pawn takes control of a square that the opponent holds', () => {
    const fen = 'r1bqk1nr/ppp1bppp/2n1p3/P3P3/1P5P/2P2N2/4QPP1/RNB1KB1R b KQkq - 0 11';
    expect(deeds(fen, 'f6 Rh3 Nxe5 Nxe5', 'Qd7 Na3 Bd8 Bb2')).toEqual([]);
  });

  test('that a check saves another piece', () => {
    // Bh6+ puts the capture on d4 off for a move; the pawn is attacked as before.
    const fen = '2kr1b1r/Qp3p2/2p1b1p1/3q4/3pR3/P4P1N/1PB3P1/2KR4 b - - 6 24';
    expect(deeds(fen, 'Bh6+ f4 c5 b4', 'Qc5 Qxc5 Bxc5 Nf4')).toEqual([
      { kind: 'develops' },
      { kind: 'checks' },
    ]);
  });

  test('that a plain move of the king is prevented', () => {
    // Both moves bring the rook out of danger. After 1...Rh2 there is no Kg2: that is no reason.
    const fen = '5k2/1B3p2/pp1b2p1/3Pn3/2p2N1r/PPP3P1/5P2/R1B2K2 b - - 0 30';
    expect(deeds(fen, 'Rh2 b4 g5 Ne6+', 'Rh1+ Kg2 Re1 Nxg6+')).toEqual([]);
  });

  test('that a piece is brought out of danger to a square where it is traded', () => {
    const fen = 'N2k1r2/p5p1/1p1B4/8/P2P2Kb/7B/1P5P/1bR5 b - - 8 39';
    expect(deeds(fen, 'Be7 Bxe7+ Kxe7 Rxb1', 'Re8 Kxh4 Rh8+ Kg3')).toEqual([]);
  });

  test('that a capture is prevented which there was not before', () => {
    // 1.h4+ gives the pawn to the king. On h4 there was nothing to take.
    const fen = '8/8/p4p2/P5k1/8/7P/6K1/8 w - - 2 58';
    expect(deeds(fen, 'Kg3 f5 h4+ Kh5', 'h4+ Kxh4 Kf3 Kg5')).toEqual([
      { kind: 'nears-pawn', square: 'f6' },
    ]);
  });

  test('that the best move does not allow a move to the square it goes to itself', () => {
    const fen = '2kr2nr/1pqb1ppp/3b4/2pp4/3P3P/2P2N2/PP3PP1/RNBR1QK1 b - - 2 14';
    expect(deeds(fen, 'c4 a4 Bg4 Na3', 'Ne7 c4 cxd4 Rxd4')).toEqual([]);
  });
});

describe('what a played move does', () => {
  const done = (fen: string, moves: string) =>
    playedDeeds(fen, playLine(fen, moves.split(' '), 12)).map((deed) => deed.kind);

  test('the same deeds as those of a better move, and a few of quiet moves', () => {
    expect(done(START, 'Nf3 d5 d4 Nf6')[0]).toBe('develops');
    // A window for the king.
    const castled = '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
    expect(done(castled, 'h3 h6 Rxd8+')).toContain('gives-air');
    // It is shut in no more than before.
    expect(done('3r2k1/5ppp/8/8/8/7P/5PP1/3R2K1 w - - 0 1', 'g3 h6')).not.toContain('gives-air');
    const between = 'r4rk1/pp3ppp/8/8/8/8/1P4PP/R2N1RK1 w - - 0 1';
    expect(done(between, 'Ne3 Rfe8')).toContain('connects-rooks');
  });

  test('a defender for a piece that had none, and pressure on one that is defended', () => {
    const fen = '4k3/8/8/2p5/3p4/8/8/R3K1N1 w - - 0 1';
    expect(playedDeeds(fen, playLine(fen, ['Nf3', 'Kd7'], 2))).toContainEqual({
      ...{ kind: 'presses', piece: 'p', square: 'd4' },
    });
    const alone = '4k3/8/8/8/4P3/8/8/4K1N1 w - - 0 1';
    const guards = { kind: 'guards', piece: 'p', square: 'e4' };
    expect(playedDeeds(alone, playLine(alone, ['Kd1', 'Ke7'], 2))).not.toContainEqual(guards);
    expect(playedDeeds(alone, playLine(alone, ['Kf2', 'Ke7'], 2))).not.toContainEqual(guards);
  });

  test('a pawn that becomes a queen', () => {
    expect(done('8/P7/8/8/8/8/6k1/4K3 w - - 0 1', 'a8=Q+ Kg3')[0]).toBe('promotes');
  });
});

describe('what a line does later on', () => {
  const line = (moves: string) => playLine(START, moves.split(' '), 12);
  const best = line('e4 e5 Nf3 Nc6 Bb5');

  test('with its second move, or with its third', () => {
    const attack = { kind: 'attacks', targets: [{ piece: 'p', square: 'e5' }] };
    // There is a pawn on e5 only once the opponent has put it there.
    expect(laterDeed(best)).toEqual({ san: 'Nf3', deed: attack, isSoon: true, reply: 'e5' });
    const third = { san: 'Bc4', deed: { kind: 'develops' }, isSoon: false, reply: null };
    expect(laterDeed(line('e4 e5 a4 Nc6 Bc4'))).toEqual(third);
  });

  test('but not what happens in the game as well', () => {
    const instead = line('d3 e5 Nf3 Nc6');
    expect(laterDeed(best, { instead })).not.toMatchObject({ san: 'Nf3' });
    expect(laterDeed(line('a3 e5'))).toBeNull();
  });

  test('and only what can be imagined: one answer of the opponent, not two', () => {
    // With the third move f3 attacks a bishop that has not come to g4 yet.
    expect(laterDeed(line('h3 d6 h4 Bg4 f3'))).toBeNull();
    expect(laterDeed(line('e4 e5 a4 Nc6 Bc4'), { isPlayed: true })).toBeNull();
  });

  test('of the move that was played it is said that it came too early', () => {
    const played = applyMove(START, 'Nf3')!;
    expect(comesLater(line('e4 e6 Nf3'), played)).toBe(true);
    expect(comesLater(line('e4 e6 Nc3'), played)).toBe(false);
    expect(laterDeed(line('e4 e6 Nf3'), { instead: [played] })).toBeNull();
  });
});
