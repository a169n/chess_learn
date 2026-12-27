// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import { positionStatus } from '@/chess';
import { Engine, EnginePool } from '@/engine';
import { answerSearches, createFakeTransport, type FakeTransport } from '@/engine/testing';
import { evaluateGame, reviewGame } from './evaluate';
import { gameOf } from './testing';

/** A pool of scripted engines that find every position equal. */
function scriptedPool(size = 2) {
  const engines: FakeTransport[] = [];
  const pool = new EnginePool(size, () => {
    const transport = createFakeTransport(
      answerSearches((fen) => {
        const move = fen.includes(' w ') ? 'a2a3' : 'a7a6';
        return [
          `info depth 14 multipv 1 score cp 20 pv ${move}`,
          `info depth 14 multipv 2 score cp 10 pv ${move}`,
          `bestmove ${move}`,
        ];
      }),
    );
    engines.push(transport);
    return Engine.create({ transport });
  });
  const sent = () => engines.flatMap((engine) => engine.sent);
  return { pool, sent };
}

const FOOLS_MATE = gameOf('1. f3 e5 2. g4 Qh4#');

describe('evaluateGame', () => {
  test('asks for two lines at the given depth, once for each position still in play', async () => {
    const { pool, sent } = scriptedPool();
    const evals = await evaluateGame(FOOLS_MATE, pool, { depth: 14 });

    const positions = sent().filter((command) => command.startsWith('position'));
    expect(positions.sort()).toEqual(
      [FOOLS_MATE.startFen, ...FOOLS_MATE.moves.slice(0, 3).map((move) => move.fen)]
        .map((fen) => `position fen ${fen}`)
        .sort(),
    );
    expect(sent()).toContain('go depth 14');
    expect(sent().some((command) => /MultiPV value 2/.test(command))).toBe(true);

    expect(evals.map((evaluation) => evaluation.fen)).toEqual([
      FOOLS_MATE.startFen,
      ...FOOLS_MATE.moves.map((move) => move.fen),
    ]);
    // Scores are from White's side; the checkmate at the end has none.
    expect(evals[1]).toEqual({
      fen: FOOLS_MATE.moves[0].fen,
      depth: 14,
      lines: [
        { score: { type: 'cp', value: -20 }, pv: ['a7a6'] },
        { score: { type: 'cp', value: -10 }, pv: ['a7a6'] },
      ],
    });
    expect(positionStatus(evals[4].fen).isCheckmate).toBe(true);
    expect(evals[4]).toMatchObject({ depth: 0, lines: [] });
  });

  test('tells how far it is, from the start', async () => {
    const onProgress = vi.fn();
    await evaluateGame(FOOLS_MATE, scriptedPool().pool, { depth: 10, onProgress });
    expect(onProgress.mock.calls).toEqual([
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
    ]);
  });

  test('stops when it is cancelled', async () => {
    const { pool, sent } = scriptedPool(1);
    const cancel = new AbortController();
    const review = reviewGame(FOOLS_MATE, pool, {
      depth: 14,
      signal: cancel.signal,
      onProgress: (done) => {
        if (done === 2) cancel.abort();
      },
    });
    await expect(review).rejects.toMatchObject({ name: 'AbortError' });
    expect(sent().filter((command) => command.startsWith('go')).length).toBeLessThan(4);
  });

  test('does not start when it is cancelled already', async () => {
    const { pool, sent } = scriptedPool();
    const signal = AbortSignal.abort();
    await expect(reviewGame(FOOLS_MATE, pool, { depth: 14, signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(sent()).toEqual([]);
  });
});

test('reviewGame gives the review of what the engines found', async () => {
  const review = await reviewGame(FOOLS_MATE, scriptedPool().pool, { depth: 14 });
  expect(review.depth).toBe(14);
  expect(review.moves.map((move) => move.san)).toEqual(['f3', 'e5', 'g4', 'Qh4#']);
  expect(review.moves[3].winAfter).toBe(100);
  expect(review.evals).toHaveLength(5);
});
