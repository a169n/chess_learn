// When Tai asks "Are you sure?": the positions of docs/superpowers/specs/2026-12-27-are-you-sure-
// material.md with the real engine, most of them from games of simulated beginners.
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { START_FEN, applyMove } from '@/chess';
import { Engine } from '@/engine';
import { lookAt } from '@/engine/bot';
import { createNodeTransport } from '@/engine/testing';
import { judge, stalemateBy } from './danger';

let engine: Engine;
beforeAll(async () => {
  engine = await Engine.create({ transport: createNodeTransport() });
});
beforeEach(() => engine.newGame());
afterAll(() => engine.terminate());

async function asked(fen: string, san: string, level: number) {
  const move = applyMove(fen, san)!;
  const before = await lookAt(engine, fen);
  const stalemate = stalemateBy(move, before);
  if (stalemate) return stalemate;
  const after = await lookAt(engine, move.fen);
  return (await judge(move, before, after, level, (at) => lookAt(engine, at))).danger;
}

const HASTY = '8/4k2P/4p3/1pn2b2/2PR1P2/8/K6P/2q2BR1 w - - 0 44';

describe('asks', () => {
  test.each([
    [
      'a bishop that goes where the queen takes it',
      'rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPPQPPP/RNB1KBNR b KQkq - 1 2',
      'Bg4',
      2,
      { kind: 'piece', piece: 'b', square: 'g4', by: 'q', loss: 'free', isMoved: true },
    ],
    [
      'a knight that stays under attack',
      'r1bqkb1r/pppp1ppp/5n2/4p3/1nP5/P5PB/3PPP1P/RNBQK1NR b KQkq - 0 5',
      'd6',
      2,
      { kind: 'piece', piece: 'n', square: 'b4', by: 'p', isMoved: false },
    ],
    [
      'a queen for a pawn',
      'rnb1kbQ1/1p2qp1p/p5p1/4p3/3pP3/8/PPP1NPPP/R1BNKB1R w KQq - 4 10',
      'Qxg6',
      3,
      { kind: 'piece', piece: 'q', square: 'g6', loss: 'little', took: 'p', isMoved: true },
    ],
    [
      'a rook for a bishop',
      'r3k1nr/pp2pp1p/1qp2np1/5b2/2BP1P2/5N2/PP1N1PPP/1R1Q1RK1 w kq - 3 11',
      'Be2',
      5,
      { kind: 'piece', piece: 'r', square: 'b1', by: 'b', loss: 'cheaper' },
    ],
    [
      'a mate in one',
      '2kr1b1r/1pp2ppp/p6n/P4b2/QP3B2/2Pp4/3N2PP/R3K1NR b KQ - 1 15',
      'Re8+',
      3,
      { kind: 'mate', mateIn: 1 },
    ],
    ['a mate in two', HASTY, 'h8=Q', 3, { kind: 'mate', mateIn: 2 }],
    [
      'a pawn that queens',
      '5k2/P7/8/1p3K2/2p4r/2p5/2n5/8 b - - 0 54',
      'b4',
      5,
      { kind: 'queening', square: 'a7', moves: ['a7a8q'] },
    ],
    ['a stalemate', 'B6k/5Q2/2P5/6P1/8/2P5/8/6RK w - - 5 54', 'c7', 5, { kind: 'stalemate' }],
    [
      'a fork',
      'r1b1kb1r/ppppnpp1/2n2q2/1N5p/3pP3/2P2N2/PP2BPPP/R1BQK2R b KQkq - 1 7',
      'd6',
      7,
      { kind: 'fork', piece: 'r', square: 'a8', moves: ['b5c7', 'c7a8'], by: 'n' },
    ],
    [
      'the Halloween gambit',
      'r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4',
      'Nxe5',
      1,
      { kind: 'piece', piece: 'n', square: 'e5', loss: 'little' },
    ],
  ])('%s', async (_what, fen, san, level, expected) => {
    expect(await asked(fen, san, level)).toMatchObject(expected);
  });
});

describe('is silent', () => {
  test.each([
    ['at a mate in two against the first levels', HASTY, 'h8=Q', 1],
    [
      'at a sound sacrifice',
      'r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6',
      'Nxf7',
      1,
    ],
    [
      'where what is lost cannot be seen on the board',
      'r1bqkbnr/1p1p1ppp/p1n1p3/8/3B4/N6N/PPP1PPPP/R2QKB1R w KQkq - 0 6',
      'c4',
      4,
    ],
  ])('%s', async (_what, fen, san, level) => {
    expect(await asked(fen, san, level)).toBeNull();
  });

  test.each([
    ["King's gambit", 'e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O gxf3 Qxf3'],
    ['Evans gambit', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O'],
    ['Danish gambit', 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2'],
    ["Queen's gambit", 'd4 d5 c4 dxc4 e4'],
    ['the Fried Liver', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+'],
    ['the Greek gift', 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 Bb4 Bd3 O-O Bxh7+ Kxh7 Ng5+'],
    [
      'the opera game',
      'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
    ],
  ])('at every move of %s', async (_what, line) => {
    let fen = START_FEN;
    const found: string[] = [];
    for (const san of line.split(' ')) {
      const move = applyMove(fen, san)!;
      if (!move.isCheckmate && (await asked(fen, san, 4))) found.push(san);
      fen = move.fen;
    }
    expect(found).toEqual([]);
  });
});
