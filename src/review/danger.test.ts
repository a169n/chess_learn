// The rules of "Are you sure?" with given lines, where what the engine says must not be left to
// chance. With the real engine: danger.engine.test.ts.
import { describe, expect, test } from 'vitest';
import { applyMove } from '@/chess';
import { judge, type Verdict } from './danger';
import type { PositionEval } from './types';

/** A look at a position: the score from the side of the learner, whose move it is about. */
const seen = (fen: string, score: number, line: string, own: 'w' | 'b'): PositionEval => ({
  fen,
  depth: 12,
  lines: [{ score: { type: 'cp', value: own === 'w' ? score : -score }, pv: line.split(' ') }],
});

type Look = [score: number, line: string];

/** What is said of a move: the engine's view before it, after it, and after its capture. */
async function verdict(
  fen: string,
  san: string,
  looks: { before: Look; after: Look; then?: Look },
  level = 3,
): Promise<Verdict> {
  const move = applyMove(fen, san)!;
  const at = (where: string, [score, line]: Look) => seen(where, score, line, move.color);
  return judge(move, at(fen, looks.before), at(move.fen, looks.after), level, (where) => {
    if (!looks.then) throw new Error('nothing more was to be looked at');
    return Promise.resolve(at(where, looks.then));
  });
}

describe('a piece that hangs', () => {
  test('is asked about where the computer has a check to give first', async () => {
    // The review calls this one "there was a better move": the bishop falls with the second move.
    const { danger } = await verdict(
      'rn1qkbnr/pp2pppp/8/2pp1b2/3P4/4P3/PPPB1PPP/RN1QKBNR b KQkq - 0 4',
      'Bxc2',
      {
        before: [60, 'c5d4 e3d4 b8c6 g1f3 e7e6'],
        after: [-570, 'f1b5 b8d7 d1c2 c5d4 e3d4 a7a6 b5d7 d8d7 c2b3 a8c8 b1c3'],
        then: [-560, 'c5d4 c2a4 b8d7 e3d4 e7e6 h2h4'],
      },
    );
    expect(danger).toMatchObject({ kind: 'piece', square: 'c2', by: 'q', loss: 'little' });
  });

  test('is not asked about where something else was missed and it comes back', async () => {
    // The knight on e5 can be taken, but then the queen takes the rook on h8.
    const { danger } = await verdict('4k2r/8/3p4/8/8/2N5/1P6/Q3K3 w - - 0 1', 'Ne4', {
      before: [900, 'c3d5 e8f7 a1h8'],
      after: [400, 'd6d5 a1h8 e8d7'],
      then: [400, 'a1h8 e8d7'],
    });
    expect(danger).toBeNull();
  });

  test('a pawn that takes a rook and is taken on its last rank has won the rook', async () => {
    // The engine lets it become a rook there, for it is taken anyway.
    const HERE = 'r2qkb1r/pP1b1pp1/2p2n1p/4P3/3N4/3pB3/1P3PPP/R2Q1RK1 b kq - 0 15';
    for (const piece of ['r', 'q']) {
      const { danger } = await verdict(HERE, 'Bc5', {
        before: [-90, 'a8b8 e5f6 d8f6 f1e1 f8e7'],
        after: [-690, `b7a8${piece} d8a8 e5f6 c5d4 e3d4 e8g8 f6g7`],
      });
      expect(danger).toMatchObject({ kind: 'piece', piece: 'r', square: 'a8', loss: 'cheaper' });
    }
  });
});

describe('a fork', () => {
  const HERE = 'r3k2r/1p4pp/2pbbn2/8/p3PP2/P1N5/1PP3PP/R1B2R1K b kq - 0 16';
  test('without a check names both pieces: either can be saved', async () => {
    const { danger } = await verdict(HERE, 'h6', {
      before: [420, 'd6c5 e4e5 f6d5 c3e4 c5e7'],
      after: [-10, 'e4e5 d6e7 e5f6 e7f6 f1e1 e8f7 c3e4'],
      // (Nothing hangs before the pawn has gone there.)
    });
    expect(danger).toMatchObject({ kind: 'fork', piece: 'n', other: 'b', isCheck: false });
  });

  test('with a check names the one that is lost', async () => {
    const { danger } = await verdict(
      'r1b1kb1r/ppppnpp1/2n2q2/1N5p/3pP3/2P2N2/PP2BPPP/R1BQK2R b KQkq - 1 7',
      'd6',
      {
        before: [-280, 'e8d8 c3d4 a7a6 b5c3 d7d6'],
        after: [-790, 'b5c7 e8d8 c7a8 h5h4 e1g1 h4h3 g2g3'],
      },
    );
    expect(danger).toMatchObject({ kind: 'fork', piece: 'r', other: null, isCheck: true });
  });
});

test('a beginner who is far behind is still asked, and a strong player is not', async () => {
  const HERE = '1nq2knr/2r3p1/p3pp2/3p3p/2p2PP1/1PN1P3/P1PP3P/R1N1K2R w KQ - 0 16';
  const looks = {
    before: [-760, 'g4h5 h8h5 b3c4 c7c4 c1e2'],
    after: [-1310, 'c4d3 c2d3 g8e7 g4h5 h8h5 c3a4 c7c1'],
  } satisfies { before: Look; after: Look };
  expect((await verdict(HERE, 'Nd3', looks, 4)).danger).toMatchObject({ square: 'd3' });
  expect((await verdict(HERE, 'Nd3', looks, 7)).danger).toBeNull();
});

describe('what may be said of a good move', () => {
  const HERE = 'r2qkb1r/pP1b1pp1/2p2n1p/4P3/3N4/3pB3/1P3PPP/R2Q1RK1 b kq - 0 15';
  const before: Look = [-100, 'a8b8 e5f6 d8f6 f1e1 f8e7'];

  test('no praise where a piece still hangs: it is the best there was, and no more', async () => {
    // The rook is saved, and the pawn takes the knight.
    const after: Look = [-110, 'e5f6 d8f6 f1e1 f8e7 d4b3'];
    expect(await verdict(HERE, 'Rb8', { before, after })).toMatchObject({
      danger: null,
      good: 'least',
    });
  });

  test('nothing at all where it hangs and the engine has something else in mind', async () => {
    const after: Look = [-110, 'd1d3 b8b7 e5f6 d8f6'];
    expect((await verdict(HERE, 'Rb8', { before, after })).good).toBeNull();
  });

  test('praise where nothing is lost, and none for a move that is worse than it could be', async () => {
    const OPEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
    const looks = (score: number) => ({
      before: [40, 'f1b5 a7a6 b5a4 g8f6'] as Look,
      after: [score, 'g8f6 f1b5 f8b4 e1g1'] as Look,
    });
    expect((await verdict(OPEN, 'Nc3', looks(30))).good).toBe('safe');
    expect((await verdict(OPEN, 'Nc3', looks(-60))).good).toBeNull();
  });
});
