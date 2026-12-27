// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { deedsOf } from './deeds';
import { habitOf } from './habits';
import { playLine } from './lines';

/** What is wrong with the first move of `played`. Moves are in SAN. */
function habit(fen: string, best: string, played: string, before?: [fen: string, moves: string]) {
  const line = (from: string, moves: string) => playLine(from, moves.split(' '), 12);
  const [expected, [move, ...replies]] = [line(fen, best), line(fen, played)];
  const history = before ? line(...before) : [];
  const deeds = deedsOf(fen, expected, [move, ...replies], history.at(-1));
  return habitOf(fen, move, expected, replies, { deeds, history });
}

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('the reply', () => {
  test('attacks the piece that has just moved', () => {
    expect(
      habit(
        '1rbqkbnr/pppppppp/8/8/3n3P/4PN2/PPPP1PP1/RNBQKBR1 b Qk - 2 4',
        'Nxf3+ Qxf3 e5 Qg3',
        'Nf5 e4 Nfh6 g4',
      ),
    ).toEqual({ kind: 'loses-time', piece: 'n', after: 'e4' });
  });

  test('attacks another piece, which goes away', () => {
    expect(
      habit(
        'r1bq1rk1/1pppn1pp/4pp1n/p7/3N3P/P1PBP3/1PPB1PP1/R2Q1RK1 b - - 3 10',
        'e5 Nb5 d6 c4',
        'b6 Qf3 Rb8 Qg3',
      ),
    ).toEqual({ kind: 'loses-time', piece: 'r', square: 'a8', after: 'Qf3' });
  });

  test('attacks a queen that came out early', () => {
    expect(
      habit(
        'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',
        'Nf6 d4 Nxd5 Nf3',
        'Qxd5 Nc3 Qa5 d4',
      ),
    ).toEqual({ kind: 'early-queen', after: 'Nc3' });
  });

  test('is no fault of the move when it attacks the same piece after the best one', () => {
    // ...d4 hits the knight on c3 all the same.
    expect(
      habit(
        'r1b1kb1r/1pqn1ppp/p1p2n2/3pp3/4P3/PPNB1N1P/1BPP1PP1/R2QK2R w KQkq - 2 9',
        'O-O d4 Ne2 Nc5',
        'Qe2 d4 Nd1 Nc5',
      ),
    ).toBeNull();
  });

  test('is one when the same reply attacks nothing after the best one', () => {
    expect(
      habit(
        'r1bqkb1r/ppp1pppp/n2p3n/8/8/PPN2N2/2PPPPPP/R1BQKB1R b KQkq - 1 4',
        'c6 e4 Nc7 d4 g6 Bb2',
        'Bf5 e4 Bd7 d4 g6 Qd2',
      ),
    ).toEqual({ kind: 'loses-time', piece: 'b', after: 'e4' });
    // After 1...Nf6 the queen is still at home.
    expect(
      habit(
        'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',
        'Nf6 Nc3 Nxd5 Nf3',
        'Qxd5 Nc3 Qa5 d4',
      ),
    ).toEqual({ kind: 'early-queen', after: 'Nc3' });
  });

  test('gives check along a line that the move has opened', () => {
    const fen = 'rnbqkbnr/pppp1ppp/4p3/8/8/4P3/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    expect(habit(fen, 'd4 d5 Nf3 Nf6', 'f4 Qh4+ g3 Qe7')).toEqual({
      kind: 'opens-king',
      after: 'Qh4+',
    });
  });

  test('pins a piece to the king', () => {
    expect(
      habit(
        '2bq1b1r/rp2p1p1/p1n1kn1p/2P5/2Pp1B2/P1N2NP1/1PQ1PP1P/3RKB1R b K - 7 13',
        'Kf7 Ne5+ Kg8 Bg2',
        'a5 Qg6 Kd7 Nxd4',
      ),
    ).toEqual({ kind: 'gets-pinned', piece: 'n', square: 'f6', after: 'Qg6' });
  });

  test('is not called a pin when it only trades', () => {
    // Rxe8 stands between the rook on d8 and its king, and Rxe8 takes it.
    expect(
      habit(
        '2kr3r/1pqb1ppp/3b4/2pp1n2/3P3P/N1P2N2/PP3PP1/R1B1RQK1 b - - 6 16',
        'c4 Nc2 Rhe8 a4',
        'Rhe8 Rxe8 Rxe8 Nb5',
      ),
    ).toBeNull();
  });
});

describe('castling', () => {
  const FEN = 'r1bqkbnr/pppp1ppp/n7/4N3/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 3';

  test('is lost by a move of the king', () => {
    expect(habit(FEN, 'd6 Nf3 d5 e4', 'Ke7 d4 Ke8 e4')).toEqual({ kind: 'no-castling' });
  });

  test('is lost to a check that drives the king out, not to a trade of queens', () => {
    expect(
      habit(
        'r1b1kbnr/pp2p1pp/2nq4/2pp1p2/4P3/P1N2P1P/1PPP2P1/R1BQKBNR w KQkq - 1 6',
        'Bb5 d4 Nce2 Qg6',
        'd3 Qg3+ Kd2 d4',
      ),
    ).toEqual({ kind: 'no-castling', after: 'Qg3+' });
    expect(
      habit(
        'rnb1kb1r/pp2pppp/5n2/2Pq4/8/8/PP2PPPP/RNBQKBNR w KQkq - 0 5',
        'Qxd5 Nxd5 e4 Nb4',
        'Nc3 Qxd1+ Kxd1 e5',
      ),
    ).toBeNull();
  });

  test('is no loss where the king has to go anyway', () => {
    // After the best move, Kf8, Black cannot castle either.
    expect(
      habit(
        'rnbqk2r/1p3p2/p3p1p1/2pnP2p/3pN2P/3P1NP1/PPP2PB1/R1Q1K2R b KQkq - 0 13',
        'Kf8 c3 dxc3 bxc3',
        'a5 Nd6+ Ke7 Ng5',
      ),
    ).toBeNull();
  });
});

describe('the opening', () => {
  test('the same piece once more', () => {
    const fen = 'rnbqk2r/pppp1ppp/5n2/4p3/1b2P3/2N2P2/PPPPN1PP/R1BQKB1R b KQkq - 0 4';
    const lines = [fen, 'd5 a3 Ba5 exd5', 'Ba5 d4 exd4 Qxd4'] as const;
    const before = ['rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2', 'Bb4'] as const;
    expect(habit(...lines, [...before])).toEqual({ kind: 'same-piece', piece: 'b' });
    // It is not known without the moves of the game.
    expect(habit(...lines)).toBeNull();
  });

  test('a rook before the knights and bishops', () => {
    expect(
      habit(
        'r1bqkbnr/pppppppp/2n5/8/7P/5N2/PPPPPPP1/RNBQKB1R b KQkq - 0 2',
        'e5 d4 exd4 Nxd4',
        'Rb8 d4 d5 c4',
      ),
    ).toEqual({ kind: 'too-early', piece: 'r' });
  });

  test('a pawn on the edge', () => {
    expect(habit(START, 'e4 e5 Nf3 Nc6', 'h4 d5 d4 Nf6')).toEqual({ kind: 'edge-pawn' });
  });

  test('a knight on the edge, and how few squares it has there', () => {
    expect(habit(START, 'e4 e5 Nf3 Nc6', 'Na3 d5 d4 Nf6')).toEqual({
      kind: 'edge-knight',
      square: 'a3',
      squares: 4,
    });
  });

  test('nothing where the best move does not follow the advice either', () => {
    expect(habit(START, 'a3 d5 d4 Nf6', 'h4 d5 d4 Nf6')).toBeNull();
  });
});
