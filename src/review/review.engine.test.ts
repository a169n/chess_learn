// Reviews real games with the vendored engine, in Node: `npm run test:engine`.
import { afterAll, describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { OpeningBook, parseGame } from '@/chess';
import type { OpeningsData } from '@/chess';
import { Engine, EnginePool } from '@/engine';
import { createNodeTransport } from '@/engine/testing';
import { explain, reviewGame, tryMove } from './index';

const pool = new EnginePool(2, () => Engine.create({ transport: createNodeTransport() }));
afterAll(() => pool.terminate());

const book = new OpeningBook(
  JSON.parse(readFileSync('public/data/openings.json', 'utf8')) as OpeningsData,
);

describe('a review with the real engine', () => {
  test('Scholar’s mate: the move that allows it is a blunder, and the review says why', async () => {
    const game = parseGame('1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0')!;
    const progress: number[] = [];
    const review = await reviewGame(game, pool, {
      depth: 12,
      book,
      onProgress: (done, total) => progress.push(done / total),
    });

    expect(progress.at(-1)).toBe(1);
    expect(progress).toHaveLength(8); // seven positions, and the start; the mate is not searched

    const [blunder, checkmate] = review.moves.slice(-2);
    expect(blunder).toMatchObject({ san: 'Nf6', color: 'b', label: 'blunder', winAfter: 0 });
    expect(blunder.facts[0]).toEqual({ kind: 'allows-mate', n: 1 });
    expect(explain(blunder, 'en', 'latin')).toMatch(/^White can now give checkmate in 1 move\./);
    expect(explain(blunder, 'ru', 'latin')).toMatch(
      /^Теперь белые могут поставить мат в\u00A01\u00A0ход\./,
    );
    expect(checkmate).toMatchObject({ san: 'Qxf7#', winAfter: 100, loss: 0, facts: [] });

    expect(review.moves[0].label).toBe('theory');
    expect(review.opening?.name).toMatch(/Bishop|Italian|Open|King|Vienna/);
    expect(review.counts.b.blunder).toBe(1);
    expect(review.accuracy.w).toBeGreaterThan(review.accuracy.b);

    // "Try again" after the blunder: the usual defence is accepted, another mistake is not.
    const engine = await Engine.create({ transport: createNodeTransport() });
    try {
      expect(await tryMove(blunder, 'g6', engine)).toMatchObject({ accepted: true });
      expect(await tryMove(blunder, 'a6', engine)).toMatchObject({ accepted: false, winAfter: 0 });
    } finally {
      engine.terminate();
    }
  });
});
