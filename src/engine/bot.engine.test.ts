// The levels of the computer on the engine the site ships: `npm run test:engine`.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { applyMove, isPromotion, legalDests, positionStatus, START_FEN } from '@/chess';
import { BOT_LEVELS, botMove, hintMove } from './bot';
import { Engine } from './engine';
import { createNodeTransport } from './testing';

function legalMoves(fen: string): string[] {
  return [...legalDests(fen)].flatMap(([from, squares]) =>
    squares.flatMap((to) =>
      isPromotion(fen, from, to) ? ['q', 'r', 'b', 'n'].map((p) => from + to + p) : [from + to],
    ),
  );
}

const POSITIONS = {
  'the start': START_FEN,
  'a middlegame, Black to move':
    'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 4 4',
  'a pawn about to promote': '1n5k/P7/8/8/8/8/8/K7 w - - 0 1',
  'a single legal move': '7k/8/8/8/8/8/5q2/7K w - - 0 1',
};

describe('the computer on the real engine', () => {
  let engine: Engine;

  beforeAll(async () => {
    engine = await Engine.create({ transport: createNodeTransport() });
  });
  afterAll(() => engine.terminate());

  test.each(BOT_LEVELS)('level $level plays legal moves, and soon', async (level) => {
    for (const [name, fen] of Object.entries(POSITIONS)) {
      const legal = legalMoves(fen);
      const started = Date.now();
      const move = await botMove(engine, fen, legal, level);
      expect(legal, name).toContain(move);
      expect(applyMove(fen, move), name).not.toBeNull();
      // Two seconds for the highest level, and room for a busy machine.
      expect(Date.now() - started, name).toBeLessThan(8_000);
    }
  });

  test('level 1 plays a whole game against level 5 by the rules', async () => {
    let fen = START_FEN;
    for (let ply = 0; ply < 80 && positionStatus(fen).legalMoveCount > 0; ply++) {
      const level = BOT_LEVELS[ply % 2 === 0 ? 0 : 4];
      const played = applyMove(fen, await botMove(engine, fen, legalMoves(fen), level));
      expect(played).not.toBeNull();
      fen = played!.fen;
    }
  });

  test('a hint after a weakened move is the best move', async () => {
    const mateInOne = '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1';
    await botMove(engine, mateInOne, legalMoves(mateInOne), BOT_LEVELS[5]);
    expect(await hintMove(engine, mateInOne)).toBe('a1a8');
  });
});
