// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import type { Score } from '@/engine';
import { giftOf, mateOfferOf, sacrificed } from './gift';
import { mate } from './testing';
import type { PositionEval } from './types';

/** An evaluation of a position; the moves are in SAN. */
function evalOf(fen: string, line: string, score: Score = { type: 'cp', value: 300 }) {
  const pv: string[] = [];
  let at = fen;
  for (const san of line.split(' ')) {
    const move = applyMove(at, san)!;
    pv.push(move.uci);
    at = move.fen;
  }
  return { fen, depth: 14, lines: [{ score, pv }] } satisfies PositionEval;
}

/** What a move offers and what comes of it, with the engine's line behind it. */
function gift(fen: string, san: string, line: string, mateIn: number | null = null) {
  const move = applyMove(fen, san)!;
  const after = evalOf(move.fen, line);
  const offer = sacrificed(fen, move, after);
  return offer && giftOf(move, after, offer, mateIn);
}

// Morphy's game at the opera, before 13.Rxd7.
const OPERA = '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13';

describe('what a sacrifice gives up and gets', () => {
  test('a rook for a knight, and a rook comes back', () => {
    const line = 'Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qxe6+ fxe6 Be3';
    expect(gift(OPERA, 'Rxd7', line)).toEqual({
      ...{ gives: 'r', got: 'n', isTaken: true },
      gain: { kind: 'winsBack', san: 'Bxd7+', piece: 'r', isMore: false },
    });
  });

  test('a rook is given all the same where it wins the queen', () => {
    expect(gift(OPERA, 'Rxd7', 'Nxd7 Bxe7 Bxe7 Bxd7+ Rxd7 Qb8+ Rd8 Qxe5')).toMatchObject({
      ...{ gives: 'r', isTaken: true },
      gain: { kind: 'winsBack', san: 'Bxe7', piece: 'q', isMore: true },
    });
  });

  test('checkmate goes before everything else', () => {
    expect(gift(OPERA, 'Rxd7', 'Rxd7 Rd1', 5)?.gain).toEqual({ kind: 'mate', n: 5 });
    // The side that is mated has given nothing for it.
    expect(gift(OPERA, 'Rxd7', 'Rxd7 Rd1', -5)?.gain).toEqual({ kind: 'keeps', isBehind: true });
  });

  test('a row of checks', () => {
    // 1.Bxh7+ Kxh7 2.Ng5+, and the king is chased.
    const fen = 'r1bq1rk1/pp1nbppp/2p1p3/3pP3/3P4/2PB1N2/PP3PPP/R2QK2R w KQ - 0 10';
    expect(gift(fen, 'Bxh7+', 'Kxh7 Ng5+ Kg6 Qd3+ f5 Qg3')).toEqual({
      ...{ gives: 'b', got: 'p', isTaken: true },
      gain: { kind: 'checks', sans: ['Ng5+', 'Qd3+'] },
    });
  });

  test('a piece that the best answer leaves alone', () => {
    // Byrne against Fischer, 11…Na4: the knight can be taken, and the queen steps back.
    const fen = 'r2q1rk1/pp2ppbp/1np2np1/2Q3B1/3PP1b1/2N2N2/PP3PPP/3RKB1R b K - 6 11';
    expect(gift(fen, 'Na4', 'Qb4 Nxc3 bxc3 Nxe4')).toEqual({
      ...{ gives: 'n', got: null, isTaken: false },
      gain: { kind: 'declined', reply: 'Qb4' },
    });
  });

  test('whoever takes is checkmated, as the game has shown', () => {
    // Légal's mate: 5.Nxe5 leaves the queen, and 5…Bxd1 6.Bxf7+ Ke7 7.Nd5#.
    const fen = 'rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5';
    const move = applyMove(fen, 'Nxe5')!;
    const after = evalOf(move.fen, 'dxe5 Qxg4 Nc6 d3');
    const greedy = applyMove(move.fen, 'Bxd1')!;
    const replied = { move: greedy, after: evalOf(greedy.fen, 'Bxf7+ Ke7 Nd5#', mate(2)) };
    const offer = sacrificed(fen, move, after, replied)!;
    expect(giftOf(move, after, offer, null)).toEqual({
      ...{ gives: 'q', got: 'p', isTaken: false },
      gain: { kind: 'punishes', n: 2 },
    });
    // Without that it is a pawn that is won: the knight comes back with the bishop.
    expect(sacrificed(fen, move, after)).toBeNull();
  });
});

describe('what is no sacrifice', () => {
  test('a trade', () => {
    expect(gift('4k3/8/8/3n4/8/2N5/8/3RK3 w - - 0 1', 'Nxd5', 'Kd7')).toBeNull();
  });

  test('a trade with a check in between', () => {
    // 4.h3 asks the bishop: it takes the knight, and the queen takes it back.
    const fen = 'rn1qkbnr/pp2pppp/8/2pp4/6b1/2N1PN2/PPPP1PPP/R1BQKB1R w KQkq - 2 4';
    expect(gift(fen, 'h3', 'Bxf3 Bb5+ Nd7 Qxf3 e6 b3')).toBeNull();
    // The knight is covered by the pawn on c3.
    const covered = '6k1/7p/2N1p1b1/2bpP1P1/P6P/2P2RP1/2r2R2/6K1 w - - 5 33';
    expect(gift(covered, 'Nd4', 'Bxd4 Rf8+ Kg7 cxd4 Rc1+ Kh2')).toBeNull();
    // Queen for queen, and a rook more.
    const hung = '8/1r5Q/p2p1k2/3P4/8/8/5P2/3qRK1B b - - 1 54';
    expect(gift(hung, 'Qxe1+', 'Kxe1 Rxh7 Be4 Rh4')).toBeNull();
  });

  test('a piece that is left because the king is in check', () => {
    const fen = 'r4k2/1bp1n2p/1pr5/p2p4/Pb4pP/3P1B2/QP1NRPP1/2KR4 w - - 2 27';
    expect(gift(fen, 'Kb1', 'gxf3 Nxf3 Bc8 Nd4')).toBeNull();
  });

  test('a piece that could not be kept', () => {
    // The queen is pinned to the king: it can only be sold for the rook.
    const fen = '3rr1k1/8/8/8/8/8/4Q3/4K3 w - - 0 1';
    expect(gift(fen, 'Qxe8+', 'Rxe8+ Kd2')).toBeNull();
  });
});

describe('a mate by a piece that is given up', () => {
  test('names the piece, and whether it has to be taken', () => {
    const fen = '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16';
    const move = applyMove(fen, 'Qb8+')!;
    const after = evalOf(move.fen, 'Nxb8 Rd8#', mate(1));
    expect(mateOfferOf(move, after)).toEqual({
      ...{ piece: 'q', reply: 'Nxb8', then: 'Rd8#', isForced: true },
    });
  });

  test('is nothing where the piece is safe', () => {
    const move = applyMove('7k/6pp/8/8/8/8/5PPP/RR4K1 w - - 0 1', 'Ra7')!;
    expect(mateOfferOf(move, evalOf(move.fen, 'g6 Rb8#', mate(1)))).toBeNull();
  });
});
