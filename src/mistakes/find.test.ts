import { beforeEach, expect, test, vi } from 'vitest';
import { applyMove, parseGame } from '@/chess';
import type { GameReview } from '@/review';
import { mistakesIn } from './find';
import { puzzleOf, type ErrorInGame } from './question';
import { mistake } from './testing';

vi.mock('./question', () => ({ puzzleOf: vi.fn() }));

const game = parseGame('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O 7. h3 h6 *')!;

/** White's moves are all errors, each dearer than the one before it. */
const review = {
  moves: game.moves.map((move, i) => ({
    ...{ color: move.color, label: i % 2 === 0 ? 'blunder' : 'best', loss: 20 + i },
    ...{ fenBefore: game.moves[i - 1]?.fen ?? game.startFen, winBefore: 60, winAfter: 20 },
  })),
  evals: [game.startFen, ...game.moves.map(({ fen }) => fen)].map((fen) => ({
    ...{ fen, depth: 10, lines: [{ score: { type: 'cp', value: 0 }, pv: ['a7a6'] }] },
  })),
} as unknown as GameReview;

const ask = vi.fn();
beforeEach(() => {
  vi.mocked(puzzleOf).mockReset();
});

test('at most four of a game, the dearest, in the order of the game', async () => {
  vi.mocked(puzzleOf).mockImplementation(async ({ played }: ErrorInGame) => ({
    puzzle: { ...mistake(), id: played.san, moves: ['a7a6', played.uci] },
  }));
  const found = await mistakesIn(game, review, 'w', ask);
  expect(found.map(({ id, ply }) => [id, ply])).toEqual([
    ['c3', 7],
    ['d3', 9],
    ['O-O', 11],
    ['h3', 13],
  ]);
  expect(await mistakesIn(game, review, 'b', ask)).toEqual([]);
});

test('the same answer overlooked twice is one puzzle', async () => {
  vi.mocked(puzzleOf).mockResolvedValue({ puzzle: mistake() });
  expect(await mistakesIn(game, review, 'w', ask)).toHaveLength(1);
});

test('the same piece on the same square, a few moves later, is one puzzle', async () => {
  // The knight on c1 can be taken by the king, who stands on another square each time.
  const from: Record<string, [string, string[]]> = {
    c3: ['8/7p/p6P/P7/2PP4/2p3k1/2K5/2n5 b - - 9 52', ['g3f3', 'c2c1']],
    d3: ['8/7p/p6P/P7/2PP2k1/2p5/8/1Kn5 b - - 11 53', ['g4f4', 'b1c1']],
  };
  let last = from.d3;
  vi.mocked(puzzleOf).mockImplementation(async ({ played: { san } }: ErrorInGame) => {
    const [fen, moves] = san === 'h3' ? last : (from[san] ?? []);
    return fen && moves ? { puzzle: { ...mistake(), id: san, fen, moves } } : { no: 'many' };
  });
  expect((await mistakesIn(game, review, 'w', ask)).map(({ id }) => id)).toEqual(['h3']);
  // On another square it is another thing to see.
  last = ['8/7p/p6P/P7/2PP2k1/2p5/2n5/2K5 b - - 11 53', ['g4f4', 'c1c2']];
  expect(await mistakesIn(game, review, 'w', ask)).toHaveLength(2);
});

test('an error is handed over with what was before and after it', async () => {
  vi.mocked(puzzleOf).mockResolvedValue({ no: 'many' });
  expect(await mistakesIn(game, review, 'w', ask)).toEqual([]);
  const errors = vi.mocked(puzzleOf).mock.calls.map(([error]) => error);
  const first = errors.find(({ played }) => played.san === 'e4')!;
  expect(first).toMatchObject({ before: null, start: null, next: 'e7e5' });
  const second = errors.find(({ played }) => played.san === 'Nf3')!;
  expect(second.before?.san).toBe('e5');
  expect(applyMove(second.start!, 'e7e5')?.fen).toBe(second.fenBefore);
});
