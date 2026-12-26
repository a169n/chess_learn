import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Engine, isAbortError } from './engine';
import { answerSearches, createFakeTransport, stubEngineWorker, type FakeScript } from './testing';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';
const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
const NO_KINGS = '8/8/8/8/3R4/8/8/8 w - - 0 1';

/** Lets everything that is already due happen: promise callbacks and the fake engine's lines. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * A started engine on a scripted transport. `commands()` lists what was sent after the
 * start-up. Without a script, a search ends only when the test prints its `bestmove`.
 */
async function start(script?: FakeScript, options?: { sync?: boolean }) {
  const transport = createFakeTransport(script, options);
  const engine = await Engine.create({ transport });
  const startUp = transport.sent.length;
  return { engine, transport, commands: () => transport.sent.slice(startUp) };
}

describe('Engine.create', () => {
  test('sends uci, sends isready after uciok, and is ready after readyok', async () => {
    const transport = createFakeTransport(() => []); // The test answers by hand.
    let ready = false;
    const created = Engine.create({ transport }).then((engine) => {
      ready = true;
      return engine;
    });

    await flush();
    expect(transport.sent).toEqual(['uci']);

    transport.emit('id name Stockfish 19 Lite WASM');
    transport.emit('option name MultiPV type spin default 1 min 1 max 256');
    transport.emit('uciok');
    await flush();
    expect(transport.sent).toEqual(['uci', 'isready']);
    expect(ready).toBe(false);

    transport.emit('readyok');
    expect(await created).toBeInstanceOf(Engine);
  });

  test('fails when the engine cannot be started', async () => {
    const transport = createFakeTransport(() => []);
    const created = Engine.create({ transport });
    transport.fail(new Error('the engine files did not load'));

    await expect(created).rejects.toThrow('the engine files did not load');
    expect(transport.terminated).toBe(true);
  });
});

describe('an engine that does not start', () => {
  // When the engine's .wasm file cannot be loaded, the worker neither answers nor fails.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('is given up when it has shown no sign of life for 30 seconds', async () => {
    const transport = createFakeTransport(() => []);
    const outcome = Engine.create({ transport }).then(
      () => 'started',
      (error: Error) => error.message,
    );

    await vi.advanceTimersByTimeAsync(29_999);
    expect(transport.terminated).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(await outcome).toContain('did not start');
    expect(transport.terminated).toBe(true);
  });

  test('is waited for as long as its files keep arriving', async () => {
    const transport = createFakeTransport(() => []);
    const created = Engine.create({ transport });
    // Five minutes on a very slow connection, with a little more of the file every 20 s.
    for (let seconds = 0; seconds < 300; seconds += 20) {
      await vi.advanceTimersByTimeAsync(20_000);
      transport.progress();
    }
    expect(transport.terminated).toBe(false);

    transport.emit('uciok');
    await vi.advanceTimersByTimeAsync(0);
    transport.emit('readyok');
    expect(await created).toBeInstanceOf(Engine);
  });

  test('what it prints while it starts is a sign of life too', async () => {
    const transport = createFakeTransport(() => []);
    const created = Engine.create({ transport });
    await vi.advanceTimersByTimeAsync(25_000);
    transport.emit('Stockfish 19 Lite WASM by the Stockfish developers (see AUTHORS file)');
    await vi.advanceTimersByTimeAsync(25_000);
    transport.emit('uciok');
    await vi.advanceTimersByTimeAsync(25_000);
    transport.emit('readyok');

    expect(await created).toBeInstanceOf(Engine);
  });

  test('leaves no timer behind, whether it starts or fails', async () => {
    const failing = createFakeTransport(() => []);
    const failed = Engine.create({ transport: failing }).catch(() => 'failed');
    failing.fail(new Error('the engine files did not load'));
    expect(await failed).toBe('failed');
    expect(vi.getTimerCount()).toBe(0);

    await start();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('once it has started, a long search is not taken for a dead engine', async () => {
    const { engine, transport } = await start();
    const search = engine.analyse(START, { depth: 40 });
    await vi.advanceTimersByTimeAsync(600_000);
    expect(transport.terminated).toBe(false);

    transport.emit('bestmove e2e4');
    expect((await search).bestmove).toBe('e2e4');
  });
});

describe('Engine.create without a transport', () => {
  test('starts the engine in a worker', async () => {
    const stub = stubEngineWorker();
    try {
      const engine = await Engine.create();

      expect(stub.urls).toEqual(['/engine/stockfish-19-lite-single.js']);
      expect(stub.engines[0].sent).toEqual(['uci', 'isready']);

      engine.terminate();
      expect(stub.engines[0].terminated).toBe(true);
    } finally {
      stub.restore();
    }
  });

  test('fails when the worker cannot load the engine', async () => {
    const stub = stubEngineWorker(() => []);
    try {
      const created = Engine.create();
      stub.engines[0].fail(new Error('the engine files did not load'));

      await expect(created).rejects.toThrow('the engine files did not load');
    } finally {
      stub.restore();
    }
  });

  test('fails when the browser has no workers', async () => {
    await expect(Engine.create()).rejects.toThrow();
  });
});

describe('Engine.analyse', () => {
  test('sends the number of lines, the position and the limit, in that order', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    await engine.analyse(START, { depth: 12, multipv: 2 });

    expect(commands()).toEqual([
      'setoption name MultiPV value 2',
      `position fen ${START}`,
      'go depth 12',
    ]);
  });

  test('asks for one line unless told otherwise, and passes every limit given', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    await engine.analyse(START, { nodes: 5000, movetime: 300 });
    await engine.analyse(START, { depth: 8, nodes: 1000, movetime: 50 });

    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go nodes 5000 movetime 300',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 8 nodes 1000 movetime 50',
    ]);
  });

  test('a search without any limit still gets a depth, so that it ends', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    await engine.analyse(START, {});

    expect(commands()[2]).toMatch(/^go depth \d+$/);
  });

  test('a position given as its first field alone is searched with White to move', async () => {
    const { engine, commands } = await start(
      answerSearches(() => ['info depth 3 multipv 1 score mate 1 pv a1a8', 'bestmove a1a8']),
    );
    const result = await engine.analyse('6k1/5ppp/8/8/8/8/8/R6K', { depth: 3 });

    // The engine itself refuses a FEN without the side to move.
    expect(commands()[1]).toBe('position fen 6k1/5ppp/8/8/8/8/8/R6K w - - 0 1');
    expect(result.fen).toBe('6k1/5ppp/8/8/8/8/8/R6K');
    expect(result.lines[0].score).toEqual({ type: 'mate', value: 1 });
  });

  test('a FEN cannot carry a second command', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    const result = await engine.analyse(`  ${START}\nsetoption name Hash value 1\n`, {
      depth: 2,
    });

    expect(commands()[1]).toBe(`position fen ${START} setoption name Hash value 1`);
    expect(commands()).toHaveLength(3);
    expect(result.fen).toBe(`  ${START}\nsetoption name Hash value 1\n`);
  });

  test('a position that is not text is rejected and the engine stays usable', async () => {
    const { engine, transport, commands } = await start();
    const first = engine.analyse(START, { depth: 5 });
    // From code that is not type-checked. It waits behind the first search.
    const broken = engine.analyse(undefined as unknown as string, { depth: 5 });
    const third = engine.analyse(AFTER_E4, { depth: 5 });

    await expect(broken).rejects.toThrow();
    transport.emit('bestmove e2e4');
    await flush();
    transport.emit('bestmove e7e5');

    expect((await first).bestmove).toBe('e2e4');
    expect((await third).bestmove).toBe('e7e5');
    expect(commands().filter((command) => command.startsWith('position'))).toEqual([
      `position fen ${START}`,
      `position fen ${AFTER_E4}`,
    ]);
  });

  test('resolves with the lines sorted by number, the best move and the depth', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 4 seldepth 6 multipv 2 score cp 10 nodes 900 nps 90000 pv d2d4 d7d5',
        'info depth 4 seldepth 7 multipv 1 score cp 30 nodes 900 nps 90000 pv e2e4 e7e5',
        'bestmove e2e4 ponder e7e5',
      ]),
    );

    expect(await engine.analyse(START, { depth: 4, multipv: 2 })).toEqual({
      fen: START,
      lines: [
        {
          depth: 4,
          multipv: 1,
          score: { type: 'cp', value: 30 },
          pv: ['e2e4', 'e7e5'],
          nodes: 900,
          nps: 90000,
        },
        {
          depth: 4,
          multipv: 2,
          score: { type: 'cp', value: 10 },
          pv: ['d2d4', 'd7d5'],
          nodes: 900,
          nps: 90000,
        },
      ],
      bestmove: 'e2e4',
      depth: 4,
    });
  });

  test('gives scores from White’s side when Black is to move', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 6 multipv 1 score cp 50 pv e7e5',
        'info depth 6 multipv 2 score mate 2 pv d8h4',
        'info depth 6 multipv 3 score mate -4 pv a7a6',
        'bestmove e7e5',
      ]),
    );
    const result = await engine.analyse(AFTER_E4, { depth: 6, multipv: 3 });

    expect(result.lines.map((line) => line.score)).toEqual([
      { type: 'cp', value: -50 },
      { type: 'mate', value: -2 },
      { type: 'mate', value: 4 },
    ]);
  });

  test('leaves scores as they are when White is to move', async () => {
    const { engine } = await start(
      answerSearches(() => ['info depth 6 multipv 1 score cp 50 pv e2e4', 'bestmove e2e4']),
    );

    expect((await engine.analyse(START, { depth: 6 })).lines[0].score).toEqual({
      type: 'cp',
      value: 50,
    });
  });

  test('a position with no legal move resolves with no best move and no lines', async () => {
    const { engine } = await start(
      answerSearches(() => ['info depth 0 score mate 0', 'bestmove (none)']),
    );

    expect(await engine.analyse(CHECKMATED, { depth: 5 })).toEqual({
      fen: CHECKMATED,
      lines: [],
      bestmove: null,
      depth: 0,
    });
  });

  test('no best move means no lines, whatever was printed before', async () => {
    const { engine } = await start(
      answerSearches(() => ['info depth 1 multipv 1 score cp 0 pv a2a3', 'bestmove (none)']),
    );

    expect(await engine.analyse(START, { depth: 5 })).toEqual({
      fen: START,
      lines: [],
      bestmove: null,
      depth: 0,
    });
  });

  test('ignores engine chatter and anything printed while nothing is being searched', async () => {
    const { engine, transport } = await start(
      answerSearches(() => [
        'info string NNUE evaluation using nn-61e7af4bb97d',
        'info depth 2 currmove d2d4 currmovenumber 1',
        'info depth 2 multipv 1 score cp 15 pv d2d4',
        'bestmove d2d4',
      ]),
    );
    transport.emit('info depth 9 multipv 1 score cp 500 pv a2a3');
    transport.emit('bestmove a2a3');
    const result = await engine.analyse(START, { depth: 2 });

    expect(result.lines.map((line) => line.pv)).toEqual([['d2d4']]);
    expect(result.bestmove).toBe('d2d4');
  });

  test('two searches asked for together run one after the other', async () => {
    const { engine, transport, commands } = await start();
    const first = engine.analyse(START, { depth: 5 });
    const second = engine.analyse(AFTER_E4, { depth: 6 });
    await flush();

    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 5',
    ]);

    transport.emit('info depth 5 multipv 1 score cp 10 pv e2e4');
    transport.emit('bestmove e2e4');
    await flush();

    expect(commands().slice(3)).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4}`,
      'go depth 6',
    ]);

    transport.emit('info depth 6 multipv 1 score cp 20 pv e7e5');
    transport.emit('bestmove e7e5');

    expect(await first).toMatchObject({ fen: START, bestmove: 'e2e4', depth: 5 });
    expect(await second).toMatchObject({ fen: AFTER_E4, bestmove: 'e7e5', depth: 6 });
    expect((await first).lines.map((line) => line.pv)).toEqual([['e2e4']]);
    expect((await second).lines.map((line) => line.pv)).toEqual([['e7e5']]);
  });

  test('lines that arrive while the command is still being sent are not lost', async () => {
    const { engine } = await start(
      answerSearches(() => ['info depth 3 multipv 1 score cp 10 pv e2e4', 'bestmove e2e4']),
      { sync: true },
    );

    expect(await engine.analyse(START, { depth: 3 })).toEqual({
      fen: START,
      lines: [{ depth: 3, multipv: 1, score: { type: 'cp', value: 10 }, pv: ['e2e4'] }],
      bestmove: 'e2e4',
      depth: 3,
    });
  });

  test('a long queue of searches that end at once does not overflow the stack', async () => {
    let searches = 0;
    const { engine, transport } = await start(
      (command) => {
        if (!command.startsWith('go')) return undefined;
        searches += 1;
        return searches === 1 ? [] : ['bestmove d2d4']; // Only the first one takes time.
      },
      { sync: true },
    );
    const first = engine.analyse(START, { depth: 3 });
    const rest = Array.from({ length: 5000 }, () => engine.analyse(START, { depth: 3 }));
    transport.emit('bestmove e2e4');

    expect((await first).bestmove).toBe('e2e4');
    const results = await Promise.all(rest);
    expect(results).toHaveLength(5000);
    expect(results.every((result) => result.bestmove === 'd2d4')).toBe(true);
  });
});

describe('what a search reports while it runs', () => {
  test('onInfo gets the lines found so far, best first', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 1 multipv 1 score cp 20 pv e2e4',
        'info depth 2 multipv 1 score cp 25 pv e2e4 e7e5',
        'bestmove e2e4 ponder e7e5',
      ]),
    );
    const seen: unknown[] = [];
    await engine.analyse(START, { depth: 2, onInfo: (lines) => seen.push(lines) });

    expect(seen).toEqual([
      [{ depth: 1, multipv: 1, score: { type: 'cp', value: 20 }, pv: ['e2e4'] }],
      [{ depth: 2, multipv: 1, score: { type: 'cp', value: 25 }, pv: ['e2e4', 'e7e5'] }],
    ]);
  });

  test('onInfo never sees a set of lines that is half old and half new', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 1 multipv 1 score cp 20 pv e2e4',
        'info depth 1 multipv 2 score cp 10 pv d2d4',
        // At depth 2 the two moves change places. Between these two lines the engine has
        // said "d2d4 is best" but not yet where e2e4 went.
        'info depth 2 multipv 1 score cp 25 pv d2d4 d7d5',
        'info depth 2 multipv 2 score cp 15 pv e2e4 e7e5',
        'bestmove d2d4 ponder d7d5',
      ]),
    );
    const seen: string[][] = [];
    const result = await engine.analyse(START, {
      depth: 2,
      multipv: 2,
      onInfo: (lines) => seen.push(lines.map((line) => `${line.pv[0]}@${line.depth}`)),
    });

    expect(seen).toEqual([['e2e4@1'], ['e2e4@1', 'd2d4@1'], ['d2d4@2', 'e2e4@2']]);
    expect(result.lines.map((line) => line.pv[0])).toEqual(['d2d4', 'e2e4']);
  });

  test('a score that is only a bound does not replace the exact one before it', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 14 multipv 1 score cp 30 pv e2e4 e7e5 g1f3',
        // What the engine prints when its time runs out in the middle of depth 15.
        'info depth 15 multipv 1 score cp 55 lowerbound pv e2e4 e7e5',
        'bestmove e2e4 ponder e7e5',
      ]),
    );
    const seen = vi.fn();
    const result = await engine.analyse(START, { movetime: 200, onInfo: seen });

    expect(result.lines).toEqual([
      { depth: 14, multipv: 1, score: { type: 'cp', value: 30 }, pv: ['e2e4', 'e7e5', 'g1f3'] },
    ]);
    expect(result.depth).toBe(14);
    expect(seen).toHaveBeenCalledTimes(1);
  });

  test('a set of lines with a bound in it is dropped whole', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 7 multipv 1 score cp 30 pv e2e4',
        'info depth 7 multipv 2 score cp 20 pv d2d4',
        // Stopped while looking at the second line of depth 8: d2d4 would appear twice
        // if only the bound line were left out.
        'info depth 8 multipv 1 score cp 28 pv d2d4',
        'info depth 8 multipv 2 score cp 12 upperbound pv g1f3',
        'bestmove d2d4',
      ]),
    );
    const result = await engine.analyse(START, { nodes: 4000, multipv: 2 });

    expect(result.lines.map((line) => `${line.pv[0]}@${line.depth}`)).toEqual(['e2e4@7', 'd2d4@7']);
    expect(result.bestmove).toBe('d2d4');
  });

  test('a bound is reported when it is all the engine had time to find', async () => {
    const { engine } = await start(
      answerSearches(() => [
        'info depth 1 multipv 1 score cp 55 lowerbound pv e2e4',
        'bestmove e2e4',
      ]),
    );

    expect((await engine.analyse(START, { nodes: 1 })).lines).toEqual([
      { depth: 1, multipv: 1, score: { type: 'cp', value: 55 }, pv: ['e2e4'], bound: 'lower' },
    ]);
  });

  test('an error thrown by onInfo fails that search and frees the engine', async () => {
    const { engine, commands } = await start((command) => {
      if (command === 'go depth 9') return ['info depth 1 multipv 1 score cp 10 pv e2e4'];
      if (command === 'stop') return ['bestmove e2e4'];
      if (command === 'go depth 2') return ['bestmove d2d4'];
      return undefined;
    });
    const broken = engine.analyse(START, {
      depth: 9,
      onInfo: () => {
        throw new Error('the page broke');
      },
    });

    await expect(broken).rejects.toThrow('the page broke');
    expect((await engine.analyse(START, { depth: 2 })).bestmove).toBe('d2d4');
    expect(commands().filter((command) => command === 'stop')).toHaveLength(1);
  });
});

describe('aborting a search', () => {
  test('sends stop, rejects with AbortError, and the next search has only its own lines', async () => {
    let searches = 0;
    const { engine, transport, commands } = await start((command) => {
      if (command.startsWith('go')) {
        searches += 1;
        return searches === 1
          ? ['info depth 1 multipv 1 score cp 10 pv e2e4'] // …and it goes on searching.
          : ['info depth 3 multipv 1 score cp 40 pv g1f3 b8c6', 'bestmove g1f3 ponder b8c6'];
      }
      // A stopped engine prints what it had and then its best move.
      if (command === 'stop')
        return ['info depth 2 multipv 1 score cp 99 pv d2d4', 'bestmove d2d4'];
      return undefined;
    });
    const controller = new AbortController();
    const seen: string[] = [];
    const first = engine.analyse(START, {
      depth: 30,
      signal: controller.signal,
      onInfo: (lines) => seen.push(lines[0].pv[0]),
    });
    await flush();
    expect(seen).toEqual(['e2e4']);

    // The next search is asked for before the first is aborted, so that it is waiting its
    // turn while the stopped search prints its last lines. An engine that began it at once
    // would take those lines, and the best move that ends them, for the new search.
    const second = engine.analyse(AFTER_E4_E5, { depth: 3 });
    controller.abort();
    const error: unknown = await first.catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(DOMException);
    expect(error).toMatchObject({ name: 'AbortError' });

    expect(await second).toEqual({
      fen: AFTER_E4_E5,
      lines: [{ depth: 3, multipv: 1, score: { type: 'cp', value: 40 }, pv: ['g1f3', 'b8c6'] }],
      bestmove: 'g1f3',
      depth: 3,
    });
    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 30',
      'stop',
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4_E5}`,
      'go depth 3',
    ]);
    // The stopped search's last words were read before the next position was sent…
    expect(transport.log.indexOf('< bestmove d2d4')).toBeLessThan(
      transport.log.indexOf(`> position fen ${AFTER_E4_E5}`),
    );
    // …and none of them reached the caller that had given up.
    expect(seen).toEqual(['e2e4']);
  });

  test('works before the engine has printed anything', async () => {
    const { engine, commands } = await start((command) =>
      command === 'stop' ? ['bestmove e2e4'] : undefined,
    );
    const controller = new AbortController();
    const search = engine.analyse(START, { depth: 30, signal: controller.signal });
    controller.abort();

    await expect(search).rejects.toMatchObject({ name: 'AbortError' });
    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 30',
      'stop',
    ]);
  });

  test('a signal that is already aborted sends nothing to the engine', async () => {
    const { engine, commands } = await start();
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.analyse(START, { depth: 5, signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(commands()).toEqual([]);
  });

  test('a search aborted while it waits its turn never reaches the engine', async () => {
    const { engine, transport, commands } = await start();
    const controller = new AbortController();
    const first = engine.analyse(START, { depth: 5 });
    const second = engine.analyse(AFTER_E4, { depth: 5, signal: controller.signal });
    const third = engine.analyse(AFTER_E4_E5, { depth: 5 });

    controller.abort();
    // At once: the first search is still running.
    await expect(second).rejects.toMatchObject({ name: 'AbortError' });

    transport.emit('bestmove e2e4');
    await flush();
    transport.emit('bestmove g1f3');

    expect((await first).bestmove).toBe('e2e4');
    expect((await third).bestmove).toBe('g1f3');
    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 5',
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4_E5}`,
      'go depth 5',
    ]);
  });

  test('aborting after the search has ended does nothing', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    const controller = new AbortController();
    await engine.analyse(START, { depth: 5, signal: controller.signal });
    controller.abort();
    await flush();

    expect(commands()).not.toContain('stop');
  });

  test('stops listening to the signal once the search is over', async () => {
    // One signal often serves many searches, such as every position of a game.
    const { engine } = await start(answerSearches(() => ['bestmove e2e4']));
    const controller = new AbortController();
    const added = vi.spyOn(controller.signal, 'addEventListener');
    const removed = vi.spyOn(controller.signal, 'removeEventListener');
    await engine.analyse(START, { depth: 5, signal: controller.signal });
    await engine.analyse(START, { depth: 5, signal: controller.signal });

    expect(added).toHaveBeenCalledTimes(2);
    expect(removed.mock.calls.map((call) => call[1])).toEqual(
      added.mock.calls.map((call) => call[1]),
    );
  });
});

describe('isAbortError', () => {
  test('tells a search that was aborted from one that failed', async () => {
    const { engine } = await start();
    const controller = new AbortController();
    const aborted = engine.analyse(START, { depth: 5, signal: controller.signal });
    controller.abort();

    expect(isAbortError(await aborted.catch((reason: unknown) => reason))).toBe(true);
    expect(isAbortError(new DOMException('stopped', 'AbortError'))).toBe(true);
    expect(isAbortError(new Error('the worker crashed'))).toBe(false);
    expect(isAbortError(new DOMException('no', 'NotAllowedError'))).toBe(false);
    expect(isAbortError('AbortError')).toBe(false);
    expect(isAbortError(undefined)).toBe(false);
    expect(isAbortError(null)).toBe(false);
  });
});

describe('options and new games', () => {
  test('setOption sends the option with its value', async () => {
    const { engine, commands } = await start();
    engine.setOption('Skill Level', 5);
    engine.setOption('UCI_LimitStrength', true);
    engine.setOption('EvalFile', 'nn-61e7af4bb97d.nnue');

    expect(commands()).toEqual([
      'setoption name Skill Level value 5',
      'setoption name UCI_LimitStrength value true',
      'setoption name EvalFile value nn-61e7af4bb97d.nnue',
    ]);
  });

  test('an option set during a search is sent when that search has ended', async () => {
    const { engine, transport, commands } = await start();
    const first = engine.analyse(START, { depth: 5 });
    engine.setOption('Skill Level', 3);
    const second = engine.analyse(AFTER_E4, { depth: 5 });

    expect(commands()).toHaveLength(3);

    transport.emit('bestmove e2e4');
    await first;
    await flush();
    expect(commands().slice(3)).toEqual([
      'setoption name Skill Level value 3',
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4}`,
      'go depth 5',
    ]);

    transport.emit('bestmove e7e5');
    await second;
  });

  test('newGame sends ucinewgame and waits until the engine is ready again', async () => {
    let answers = true;
    const { engine, transport, commands } = await start((command) =>
      command === 'isready' && !answers ? [] : undefined,
    );
    answers = false;
    let done = false;
    const cleared = engine.newGame().then(() => {
      done = true;
    });
    await flush();

    expect(commands()).toEqual(['ucinewgame', 'isready']);
    expect(done).toBe(false);

    transport.emit('readyok');
    await cleared;
    expect(done).toBe(true);
  });

  test('a search asked for during newGame starts after it', async () => {
    const { engine, commands } = await start(answerSearches(() => ['bestmove e2e4']));
    const cleared = engine.newGame();
    const search = engine.analyse(START, { depth: 4 });
    await Promise.all([cleared, search]);

    expect(commands()).toEqual([
      'ucinewgame',
      'isready',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 4',
    ]);
  });
});

describe('when the engine stops for good', () => {
  test('terminate stops the transport and rejects every search with AbortError', async () => {
    const { engine, transport } = await start();
    const running = engine.analyse(START, { depth: 5 });
    const waiting = engine.analyse(AFTER_E4, { depth: 5 });
    engine.terminate();

    await expect(running).rejects.toMatchObject({ name: 'AbortError' });
    await expect(waiting).rejects.toMatchObject({ name: 'AbortError' });
    await expect(engine.analyse(START, { depth: 5 })).rejects.toMatchObject({
      name: 'AbortError',
    });
    await expect(engine.newGame()).rejects.toMatchObject({ name: 'AbortError' });
    expect(transport.terminated).toBe(true);

    // Nothing more is sent to an engine that was stopped.
    const sentBefore = transport.sent.length;
    engine.setOption('Hash', 32);
    engine.terminate();
    expect(transport.sent).toHaveLength(sentBefore);
  });

  test('a transport failure rejects the running search and every later one', async () => {
    const { engine, transport } = await start();
    const running = engine.analyse(START, { depth: 5 });
    const waiting = engine.analyse(AFTER_E4, { depth: 5 });
    transport.fail(new Error('the worker crashed'));

    await expect(running).rejects.toThrow('the worker crashed');
    await expect(waiting).rejects.toThrow('the worker crashed');
    await expect(engine.analyse(START, { depth: 5 })).rejects.toThrow('the worker crashed');
    expect(transport.terminated).toBe(true);
  });
});

describe('a transport that throws', () => {
  test('counts as an engine that stopped for good', async () => {
    const transport = createFakeTransport((command) => {
      if (command.startsWith('position')) throw new Error('the engine is gone');
      return undefined;
    });
    const engine = await Engine.create({ transport });
    const waiting = [engine.analyse(START, { depth: 5 }), engine.analyse(AFTER_E4, { depth: 5 })];

    await expect(waiting[0]).rejects.toThrow('the engine is gone');
    await expect(waiting[1]).rejects.toThrow('the engine is gone');
    await expect(engine.analyse(START, { depth: 5 })).rejects.toThrow('the engine is gone');
    expect(transport.terminated).toBe(true);
    expect(transport.sent.filter((command) => command.startsWith('go'))).toEqual([]);
  });

  test('gives the engine’s own reason when it printed one before it stopped', async () => {
    // In Node the engine prints why it refuses a position and then throws this object.
    const transport = createFakeTransport((command) => {
      if (command !== `position fen ${NO_KINGS}`) return undefined;
      transport.emit(
        'info string CRITICAL ERROR: Command `position fen 8/8/8/8/3R4/8/8/8 w - - 0 1` failed. ' +
          'Reason: Unsupported position. Incorrect number of kings.',
      );
      throw { name: 'ExitStatus', message: 'Program terminated with exit(1)', status: 1 };
    });
    const engine = await Engine.create({ transport });

    await expect(engine.analyse(NO_KINGS, { depth: 5 })).rejects.toThrow(
      'Incorrect number of kings',
    );
    await expect(engine.analyse(START, { depth: 5 })).rejects.toThrow('Incorrect number of kings');
    expect(transport.terminated).toBe(true);
  });

  test('says so when the engine gave no reason', async () => {
    const transport = createFakeTransport((command) => {
      if (!command.startsWith('go')) return undefined;
      throw { name: 'ExitStatus', message: 'Program terminated with exit(1)', status: 1 };
    });
    const engine = await Engine.create({ transport });
    const error: unknown = await engine.analyse(START, { depth: 5 }).catch((reason) => reason);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('Program terminated with exit(1)');
    expect(transport.terminated).toBe(true);
  });
});

describe('a position the engine refuses', () => {
  // Stockfish prints this for a position it cannot search, and goes on with whatever
  // position it had before.
  const refusal =
    'info string CRITICAL ERROR: Command `position fen 8/8/8/8/3R4/8/8/8 w - - 0 1` failed. ' +
    'Reason: Unsupported position. Incorrect number of kings.';
  const script: FakeScript = (command) => {
    if (command === `position fen ${NO_KINGS}`) return [refusal];
    if (command === 'go depth 5') return ['info depth 1 multipv 1 score cp 10 pv a2a3'];
    if (command === 'stop') return ['bestmove a2a3'];
    if (command === 'go depth 6') {
      return ['info depth 6 multipv 1 score cp 30 pv e2e4', 'bestmove e2e4'];
    }
    return undefined;
  };

  test('rejects with the reason and reports nothing from the search of the old position', async () => {
    const { engine, commands } = await start(script);
    const seen = vi.fn();

    await expect(engine.analyse(NO_KINGS, { depth: 5, onInfo: seen })).rejects.toThrow(
      'Unsupported position. Incorrect number of kings.',
    );
    expect(seen).not.toHaveBeenCalled();

    const next = await engine.analyse(START, { depth: 6 });
    expect(next.lines.map((line) => line.pv)).toEqual([['e2e4']]);
    expect(commands()).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${NO_KINGS}`,
      'go depth 5',
      'stop',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 6',
    ]);
  });

  test('does not start a search when the refusal arrives before go is sent', async () => {
    const { engine, commands } = await start(script, { sync: true });

    await expect(engine.analyse(NO_KINGS, { depth: 5 })).rejects.toThrow(
      'Incorrect number of kings',
    );
    expect(commands()).toEqual(['setoption name MultiPV value 1', `position fen ${NO_KINGS}`]);
    expect((await engine.analyse(START, { depth: 6 })).bestmove).toBe('e2e4');
  });
});
