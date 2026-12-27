import { describe, expect, test } from 'vitest';
import { Engine } from '@/engine';
import { answerSearches, createFakeTransport, type FakeTransport } from '@/engine/testing';
import { EngineKeeper } from './engineKeeper';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** A keeper whose engines answer e2e4, except that the first `broken` of them break down. */
function keeperWith(broken = 0) {
  const engines: FakeTransport[] = [];
  const keeper = new EngineKeeper(() => {
    const breaks = engines.length < broken;
    const transport: FakeTransport = createFakeTransport(
      answerSearches(() => {
        if (breaks) transport.fail(new Error('it broke'));
        return ['info depth 1 score cp 10 pv e2e4', 'bestmove e2e4'];
      }),
    );
    engines.push(transport);
    return Engine.create({ transport });
  });
  const move = (signal?: AbortSignal) =>
    keeper.ask(async (engine) => (await engine.analyse(START, { signal })).bestmove, signal);
  return { keeper, engines, move };
}

describe('EngineKeeper', () => {
  test('asks one engine for everything', async () => {
    const { keeper, engines, move } = keeperWith();
    keeper.prepare();
    expect(await Promise.all([move(), move()])).toEqual(['e2e4', 'e2e4']);
    expect(engines).toHaveLength(1);
    expect(engines[0].sent).toContain('ucinewgame');
  });

  test('starts another engine when the first breaks down', async () => {
    const { engines, move } = keeperWith(1);
    expect(await move()).toBe('e2e4');
    expect(engines).toHaveLength(2);
    expect(engines[0].terminated).toBe(true);
  });

  test('gives up after two, and can be asked again', async () => {
    const { engines, move } = keeperWith(2);
    await expect(move()).rejects.toThrow('it broke');
    expect(await move()).toBe('e2e4');
    expect(engines).toHaveLength(3);
  });

  test('fails when the engine cannot be started, and tries again the next time', async () => {
    let starts = 0;
    const keeper = new EngineKeeper(() => {
      starts += 1;
      return Promise.reject(new Error('no file'));
    });
    const work = () => Promise.resolve('done');
    await expect(keeper.ask(work)).rejects.toThrow('no file');
    await expect(keeper.ask(work)).rejects.toThrow('no file');
    expect(starts).toBe(2);
  });

  test('an abort is an abort, and the engine stays', async () => {
    const { engines, move } = keeperWith();
    const controller = new AbortController();
    const first = move(controller.signal);
    controller.abort();
    await expect(first).rejects.toMatchObject({ name: 'AbortError' });
    expect(await move()).toBe('e2e4');
    expect(engines).toHaveLength(1);
  });

  test('close stops the engine, also one that is still starting', async () => {
    const { keeper, engines, move } = keeperWith();
    await move();
    keeper.close();
    await Promise.resolve();
    expect(engines[0].terminated).toBe(true);

    keeper.prepare();
    keeper.close();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(engines[1].terminated).toBe(true);
  });
});
