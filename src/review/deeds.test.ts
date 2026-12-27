// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { deedsOf } from './deeds';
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
      'the reply is not possible after it',
      'r1q1kb1r/ppp1pppp/n3b3/3P2N1/4p3/4BP2/PPP1P1PP/R2QKB1R b KQkq - 0 9',
      'Bd7 Nxe4 e6 Bf2',
      'exf3 dxe6 f6 exf3',
      [{ kind: 'prevents', san: 'dxe6' }],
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

describe('what is not said', () => {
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
