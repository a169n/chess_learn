import { afterEach, describe, expect, test, vi } from 'vitest';
import { Engine } from './engine';
import { EnginePool, recommendedPoolSize } from './pool';
import { createFakeTransport, stubEngineWorker, type FakeTransport } from './testing';

// Six positions and the move the scripted engines answer each of them with.
const POSITIONS = [
  { fen: '8/8/8/8/8/8/8/K1k5 w - - 0 1', move: 'a1a2' },
  { fen: '8/8/8/8/8/8/8/K2k4 w - - 0 1', move: 'b1b2' },
  { fen: '8/8/8/8/8/8/8/K3k3 w - - 0 1', move: 'c1c2' },
  { fen: '8/8/8/8/8/8/8/K4k2 w - - 0 1', move: 'd1d2' },
  { fen: '8/8/8/8/8/8/8/K5k1 w - - 0 1', move: 'e1e2' },
  { fen: '8/8/8/8/8/8/8/K6k w - - 0 1', move: 'f1f2' },
];
const FENS = POSITIONS.map((position) => position.fen);
const moveFor = (fen: string): string =>
  POSITIONS.find((position) => position.fen === fen)?.move ?? 'h1h2';

/** Lets everything that is already due happen: promise callbacks and the fake engines' lines. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const positionsSent = (transport: FakeTransport): string[] =>
  transport.sent
    .filter((command) => command.startsWith('position fen '))
    .map((command) => command.slice('position fen '.length));

/**
 * A factory of engines on scripted transports. An engine answers a search at once when
 * `answers(index)` is true for it (the default); otherwise its searches end only when the
 * test prints their `bestmove`. `failsToStart(index)` makes that engine fail to start, and
 * `neverStarts(index)` leaves it starting for ever.
 */
function fakeEngines(
  options: {
    answers?: (index: number) => boolean;
    failsToStart?: (index: number) => boolean;
    neverStarts?: (index: number) => boolean;
  } = {},
) {
  const transports: FakeTransport[] = [];
  let started = 0;
  const factory = vi.fn((): Promise<Engine> => {
    const index = started++;
    if (options.failsToStart?.(index)) return Promise.reject(new Error('out of memory'));
    let fen = '';
    const transport = createFakeTransport((command) => {
      if (options.neverStarts?.(index)) return []; // Not even `uci` is answered.
      if (command.startsWith('position fen ')) fen = command.slice('position fen '.length);
      if (command === 'stop') return [`bestmove ${moveFor(fen)}`];
      if (!command.startsWith('go') || options.answers?.(index) === false) return undefined;
      return [`info depth 3 multipv 1 score cp 10 pv ${moveFor(fen)}`, `bestmove ${moveFor(fen)}`];
    });
    transports.push(transport);
    return Engine.create({ transport });
  });
  return { factory, transports };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('recommendedPoolSize', () => {
  const sizeFor = (navigator: object | undefined): number => {
    vi.stubGlobal('navigator', navigator);
    return recommendedPoolSize();
  };

  test('leaves one core for the page and never asks for more than four engines', () => {
    expect(sizeFor({ hardwareConcurrency: 2 })).toBe(1);
    expect(sizeFor({ hardwareConcurrency: 3 })).toBe(2);
    expect(sizeFor({ hardwareConcurrency: 4 })).toBe(3);
    expect(sizeFor({ hardwareConcurrency: 8 })).toBe(4);
    expect(sizeFor({ hardwareConcurrency: 64 })).toBe(4);
  });

  test('is one engine when the device says nothing about itself', () => {
    expect(sizeFor({})).toBe(1);
    expect(sizeFor(undefined)).toBe(1);
    expect(sizeFor({ hardwareConcurrency: 1 })).toBe(1);
  });

  test('uses fewer engines on a device with little memory', () => {
    expect(sizeFor({ hardwareConcurrency: 16, deviceMemory: 8 })).toBe(4);
    expect(sizeFor({ hardwareConcurrency: 16, deviceMemory: 4 })).toBe(2);
    expect(sizeFor({ hardwareConcurrency: 16, deviceMemory: 2 })).toBe(1);
  });

  test('uses at most two engines on a phone or a tablet', () => {
    const android =
      'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
    const iphone =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
    const mac =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

    expect(sizeFor({ hardwareConcurrency: 8, userAgent: android })).toBe(2);
    expect(sizeFor({ hardwareConcurrency: 6, userAgent: iphone })).toBe(2);
    expect(sizeFor({ hardwareConcurrency: 8, userAgentData: { mobile: true } })).toBe(2);
    // An iPad says it is a Mac; its touch screen gives it away.
    expect(sizeFor({ hardwareConcurrency: 8, userAgent: mac, maxTouchPoints: 5 })).toBe(2);
    expect(sizeFor({ hardwareConcurrency: 8, userAgent: mac, maxTouchPoints: 0 })).toBe(4);
    expect(sizeFor({ hardwareConcurrency: 2, userAgent: android })).toBe(1);
  });
});

describe('EnginePool.analyseMany', () => {
  test('gives the results in the order of the positions, whichever engine ends first', async () => {
    // The first engine is slow: it ends a search only when the test says so.
    const { factory, transports } = fakeEngines({ answers: (index) => index !== 0 });
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    await flush();

    // The quick engine has done three positions while the slow one is still on its first.
    expect(positionsSent(transports[0])).toHaveLength(1);
    expect(positionsSent(transports[1])).toHaveLength(3);
    const slowFen = positionsSent(transports[0])[0];
    transports[0].emit(`info depth 3 multipv 1 score cp 10 pv ${moveFor(slowFen)}`);
    transports[0].emit(`bestmove ${moveFor(slowFen)}`);
    const results = await run;

    expect(results.map((result) => result.fen)).toEqual(FENS.slice(0, 4));
    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2', 'c1c2', 'd1d2']);
    expect(results.map((result) => result.lines[0].pv[0])).toEqual([
      'a1a2',
      'b1b2',
      'c1c2',
      'd1d2',
    ]);
  });

  test('searches every position once', async () => {
    const { factory, transports } = fakeEngines();
    const pool = new EnginePool(3, factory);
    await pool.analyseMany(FENS, { depth: 3 });

    expect(transports.flatMap(positionsSent).sort()).toEqual([...FENS].sort());
  });

  test('passes the limits and the number of lines to every search', async () => {
    const { factory, transports } = fakeEngines();
    const pool = new EnginePool(1, factory);
    await pool.analyseMany(FENS.slice(0, 2), { depth: 14, multipv: 2 });

    expect(transports[0].sent.slice(2)).toEqual([
      'setoption name MultiPV value 2',
      `position fen ${FENS[0]}`,
      'go depth 14',
      'setoption name MultiPV value 2',
      `position fen ${FENS[1]}`,
      'go depth 14',
    ]);
  });

  test('reports progress once for each position, counting up', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(2, factory);
    const progress: [number, number][] = [];
    await pool.analyseMany(FENS.slice(0, 5), { depth: 3 }, (done, total) => {
      progress.push([done, total]);
    });

    expect(progress).toEqual([
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
      [5, 5],
    ]);
  });

  test('starts no engine until there is work, and no more engines than positions', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(4, factory);

    expect(factory).not.toHaveBeenCalled();
    expect(await pool.analyseMany([], { depth: 3 })).toEqual([]);
    expect(factory).not.toHaveBeenCalled();

    await pool.analyseMany(FENS.slice(0, 2), { depth: 3 });
    expect(factory).toHaveBeenCalledTimes(2);
  });

  test('keeps its engines for the next run', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(2, factory);
    await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    const again = await pool.analyseMany(FENS.slice(2, 6), { depth: 3 });

    expect(factory).toHaveBeenCalledTimes(2);
    expect(again.map((result) => result.bestmove)).toEqual(['c1c2', 'd1d2', 'e1e2', 'f1f2']);
  });

  test('does not wait for an engine that is still starting when the work is done', async () => {
    const { factory, transports } = fakeEngines({ neverStarts: (index) => index === 1 });
    const pool = new EnginePool(2, factory);
    const results = await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });

    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2', 'c1c2', 'd1d2']);
    expect(positionsSent(transports[0])).toEqual(FENS.slice(0, 4));

    // The engine that was still starting is not forgotten: terminate stops it too.
    pool.terminate();
    transports[1].emit('uciok');
    await flush();
    transports[1].emit('readyok');
    await flush();
    expect(transports[1].terminated).toBe(true);
  });

  test('a size below one still means one engine', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(0, factory);
    const results = await pool.analyseMany(FENS.slice(0, 3), { depth: 3 });

    expect(factory).toHaveBeenCalledTimes(1);
    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2', 'c1c2']);
  });

  test('by default runs as many worker engines as recommended', async () => {
    const stub = stubEngineWorker((command) =>
      command.startsWith('go') ? ['bestmove a1a2'] : undefined,
    );
    try {
      vi.stubGlobal('navigator', { hardwareConcurrency: 4 });
      const pool = new EnginePool();
      const results = await pool.analyseMany(FENS, { depth: 3 });

      expect(results).toHaveLength(6);
      expect(stub.engines).toHaveLength(3);
      pool.terminate();
    } finally {
      stub.restore();
    }
  });
});

describe('stopping a run', () => {
  test('aborting rejects with AbortError, stops the searches and starts no more', async () => {
    const { factory, transports } = fakeEngines({ answers: () => false });
    const pool = new EnginePool(2, factory);
    const controller = new AbortController();
    const progress = vi.fn();
    const run = pool.analyseMany(FENS.slice(0, 5), { depth: 9 }, progress, controller.signal);
    await flush();
    controller.abort();

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    await flush();
    expect(transports.map((transport) => transport.sent.filter((c) => c === 'stop'))).toEqual([
      ['stop'],
      ['stop'],
    ]);
    expect(transports.flatMap(positionsSent)).toHaveLength(2);
    expect(progress).not.toHaveBeenCalled();
  });

  test('aborting does not wait for an engine that is still starting', async () => {
    const { factory } = fakeEngines({ answers: () => false, neverStarts: (index) => index === 1 });
    const pool = new EnginePool(2, factory);
    const controller = new AbortController();
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 9 }, undefined, controller.signal);
    await flush();
    controller.abort();

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
  });

  test('a signal that is already aborted starts nothing', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(2, factory);
    const controller = new AbortController();
    controller.abort();

    await expect(
      pool.analyseMany(FENS, { depth: 3 }, undefined, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(factory).not.toHaveBeenCalled();
  });

  test('terminate stops every engine and rejects the run with AbortError', async () => {
    const { factory, transports } = fakeEngines({ answers: () => false });
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 9 });
    await flush();
    pool.terminate();

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    expect(transports.map((transport) => transport.terminated)).toEqual([true, true]);
  });

  test('terminate also stops engines that are still starting', async () => {
    const { factory, transports } = fakeEngines();
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    pool.terminate();

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    await flush();
    expect(transports.map((transport) => transport.terminated)).toEqual([true, true]);
    expect(transports.flatMap(positionsSent)).toEqual([]);
  });

  test('terminate does not wait for engines that are still starting', async () => {
    const { factory } = fakeEngines({ neverStarts: () => true });
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 9 });
    await flush();
    pool.terminate();

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
  });

  test('a pool that was terminated starts new engines for the next run', async () => {
    const { factory, transports } = fakeEngines();
    const pool = new EnginePool(2, factory);
    await pool.analyseMany(FENS.slice(0, 2), { depth: 3 });
    pool.terminate();
    const results = await pool.analyseMany(FENS.slice(0, 2), { depth: 3 });

    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2']);
    expect(factory).toHaveBeenCalledTimes(4);
    expect(transports.map((transport) => transport.terminated)).toEqual([true, true, false, false]);
  });
});

describe('when engines fail', () => {
  test('a search that fails rejects the run and stops the other engines', async () => {
    const { factory, transports } = fakeEngines({ answers: () => false });
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 9 });
    await flush();
    transports[0].fail(new Error('the worker crashed'));

    await expect(run).rejects.toThrow('the worker crashed');
    await flush();
    expect(transports[1].sent.filter((command) => command === 'stop')).toEqual(['stop']);
    expect(transports.flatMap(positionsSent)).toHaveLength(2);
  });

  test('an engine that crashed is replaced on the next run', async () => {
    const { factory, transports } = fakeEngines({ answers: (index) => index >= 1 });
    const pool = new EnginePool(2, factory);
    const run = pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    await flush();
    transports[0].fail(new Error('the worker crashed'));
    await expect(run).rejects.toThrow('the worker crashed');

    const results = await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2', 'c1c2', 'd1d2']);
    expect(factory).toHaveBeenCalledTimes(3);
    expect(transports[0].terminated).toBe(true);
  });

  test('the engines that started do the work of those that could not', async () => {
    const { factory, transports } = fakeEngines({ failsToStart: (index) => index === 1 });
    const pool = new EnginePool(2, factory);
    const results = await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });

    expect(results.map((result) => result.bestmove)).toEqual(['a1a2', 'b1b2', 'c1c2', 'd1d2']);
    expect(transports).toHaveLength(1);
    expect(positionsSent(transports[0])).toEqual(FENS.slice(0, 4));
  });

  test('an engine that could not start is tried again on the next run', async () => {
    const { factory, transports } = fakeEngines({ failsToStart: (index) => index === 1 });
    const pool = new EnginePool(2, factory);
    await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });
    await pool.analyseMany(FENS.slice(0, 4), { depth: 3 });

    expect(factory).toHaveBeenCalledTimes(3);
    expect(transports).toHaveLength(2);
  });

  test('rejects with the reason when no engine could start', async () => {
    const { factory } = fakeEngines({ failsToStart: () => true });
    const pool = new EnginePool(2, factory);

    await expect(pool.analyseMany(FENS.slice(0, 4), { depth: 3 })).rejects.toThrow('out of memory');
  });

  test('a factory that throws is a failed start like any other', async () => {
    const pool = new EnginePool(2, () => {
      throw new Error('workers are not allowed here');
    });

    await expect(pool.analyseMany(FENS.slice(0, 2), { depth: 3 })).rejects.toThrow(
      'workers are not allowed here',
    );
  });

  test('an error thrown by the progress callback rejects the run', async () => {
    const { factory } = fakeEngines();
    const pool = new EnginePool(2, factory);

    await expect(
      pool.analyseMany(FENS.slice(0, 4), { depth: 3 }, () => {
        throw new Error('the page broke');
      }),
    ).rejects.toThrow('the page broke');
  });
});
