import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import { playLine } from '@/review';
import type { MistakeGoal } from '@/storage';
import { prizeIn, whyWrong } from './why';

// Positions from games of beginners. The solution, a wrong move and the best answer to it, as the
// engine gave it at depth 12.

function why(fen: string, goal: MistakeGoal, solution: string, wrong: string, answer: string) {
  const played = applyMove(fen, wrong)!;
  const prize = prizeIn(playLine(fen, solution.split(' '), 10));
  const found = whyWrong(played, playLine(played.fen, answer.split(' '), 10), goal, prize);
  return 'move' in found ? { ...found, move: found.move.san } : found;
}

describe('why a move was wrong', () => {
  const TAKEN = 'rn1qkbnr/p4ppp/Bp2p3/2pp4/3PP3/8/PPP1NPPP/RNBQK2R b KQkq - 0 6';
  const retake = { kind: 'retake', piece: 'b' } as const;

  test('the piece that was to be won gets away, or still stands', () => {
    expect(why(TAKEN, retake, 'b8a6', 'd8c7', 'a6b5 b8d7 c1f4 c7b7 e4d5 b7d5')).toEqual({
      ...{ kind: 'leaves', piece: 'b' },
    });
    expect(why(TAKEN, retake, 'b8a6', 'b8d7', 'e4d5 e6d5 c2c3 c5d4 e2d4')).toEqual({
      ...{ kind: 'stays', piece: 'b' },
    });
  });

  test('a piece is taken, at once or some moves later', () => {
    const fen = '6k1/n4ppp/8/8/8/8/5PPP/R5K1 w - - 1 2';
    const win = { kind: 'win', piece: 'n' } as const;
    // The rook goes where the knight takes it.
    expect(why(fen, win, 'a1a7', 'a1b1', 'g8f8 b1b7 f8e8 b7a7')).toMatchObject({ kind: 'stays' });
    expect(why(fen, win, 'a1a7', 'a1a6', 'a7b5')).toMatchObject({ kind: 'leaves', piece: 'n' });
    const fork = '4k2r/2n5/8/8/8/8/8/2R1K2N b - - 0 1';
    const save = { kind: 'save', piece: 'n', square: 'c7', many: false } as const;
    expect(why(fork, save, 'c7d5', 'h8g8', 'c1c7 g8g1 e1f2 g1g8')).toEqual({
      ...{ kind: 'takes', piece: 'n' },
    });
    const later = 'r3k3/8/8/1N6/8/8/8/4K2n b - - 0 1';
    expect(
      why(later, { kind: 'stop-mate' }, 'e8d7', 'h1g3', 'b5c7 e8d7 c7a8 d7c8 e1f2 g3e4'),
    ).toEqual({ kind: 'loses', piece: 'r' });
  });

  test('the piece that was to be saved is named, though something is taken for it', () => {
    const fen = '2r5/k3q3/1p2N1p1/b1p3P1/P1BP1Q1p/2P1pP1b/1P5P/2R1K3 w - - 3 40';
    const save = { kind: 'save', piece: 'n', square: 'e6', many: false } as const;
    expect(why(fen, save, 'd4d5', 'd4c5', 'h3e6 c4e6 e7e6 b2b4 b6c5')).toEqual({
      ...{ kind: 'takes', piece: 'n' },
    });
  });

  test('an exchange of queens takes nobody’s queen: what counts is the move behind it', () => {
    const fen = 'r1bqkb1r/ppp2ppp/2n5/4p3/8/P1n3P1/1P1PPP1P/1RBQKBNR w Kkq - 0 7';
    const goal = { kind: 'retake', piece: 'n' } as const;
    expect(why(fen, goal, 'b2c3', 'd2c3', 'd8d1 e1d1 c8f5 b1a1 c6a5 f1h3')).toEqual({
      ...{ kind: 'after-trade', move: 'Bf5' },
    });
    const queens = '1R6/1p2kp1p/8/1p1Qp3/4P3/2P2P2/q1P1K2P/6r1 b - - 2 25';
    const win = { kind: 'win', piece: 'q' } as const;
    expect(
      why(queens, win, 'a2c2 d5d2 g1g2 e2f1 g2d2', 'a2d5', 'e4d5 e7d6 b8b7 d6d5 b7f7'),
    ).toEqual({ kind: 'trade' });
  });

  test('mate: given, on its way, or missed', () => {
    const fen = '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - - 0 1';
    const mate = { kind: 'mate', moves: 1 } as const;
    expect(why(fen, mate, 'b1b8', 'b1d1', 'g7g6 h2h3')).toEqual({ kind: 'no-mate' });
    expect(why(fen, mate, 'b1b8', 'b1b7', 'a2a1 b7b1 a1b1')).toEqual({ kind: 'mate-soon' });
    expect(why(fen, mate, 'b1b8', 'b1b7', 'a2a1')).toEqual({ kind: 'no-mate' });
  });
});

test('the square of the prize is the one on which it stands now', () => {
  // The knight forks, the king steps aside, and the rook is taken where it has stood all the time.
  const fen = 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1';
  expect(prizeIn(playLine(fen, ['b5c7', 'e8d7', 'c7a8'], 5))).toEqual({ piece: 'r', square: 'a8' });
  // Here it comes to the square on which it is taken.
  const skewer = '6k1/8/8/8/8/8/r7/R5K1 b - - 0 1';
  expect(prizeIn(playLine(skewer, ['g8g7', 'a1a2'], 5))).toBeNull();
  const comes = '3r2k1/8/8/8/8/8/3R4/3R2K1 w - - 0 1';
  expect(prizeIn(playLine(comes, ['g1f1', 'd8d2', 'd1d2'], 5))).toEqual({
    ...{ piece: 'r', square: 'd8' },
  });
});
