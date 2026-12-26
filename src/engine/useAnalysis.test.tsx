import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { stubEngineWorker, type EngineWorkerStub, type FakeScript } from './testing';
import { useAnalysis } from './useAnalysis';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';

const GO = expect.stringMatching(/^go depth \d+$/);

let stub: EngineWorkerStub;

/** Replaces the browser's Worker with engines that follow `script`. */
function engines(script?: FakeScript): EngineWorkerStub {
  stub = stubEngineWorker(script);
  return stub;
}

/** Lets the engine's messages arrive and `ms` milliseconds pass, with React watching. */
const advance = (ms = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

/** Prints lines as the engine of the page would. */
const print = (...lines: string[]) =>
  act(async () => {
    for (const line of lines) stub.engines.at(-1)?.emit(line);
  });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  stub?.restore();
});

describe('useAnalysis', () => {
  test('is off and starts no engine while it is not enabled', async () => {
    engines();
    const { result } = renderHook(() => useAnalysis(START, { enabled: false }));
    await advance(200);

    expect(result.current).toEqual({ status: 'off', depth: 0, lines: [] });
    expect(stub.engines).toHaveLength(0);
  });

  test('is off and starts no engine without a position', async () => {
    engines();
    const { result } = renderHook(() => useAnalysis(null, { enabled: true }));
    await advance(200);

    expect(result.current).toEqual({ status: 'off', depth: 0, lines: [] });
    expect(stub.engines).toHaveLength(0);
  });

  test('loads the engine, then shows the lines as they come, then the result', async () => {
    engines(); // A search ends when the test prints its bestmove.
    const { result } = renderHook(() => useAnalysis(START, { enabled: true }));
    expect(result.current).toEqual({ status: 'loading', depth: 0, lines: [] });

    await advance();
    expect(result.current).toEqual({ status: 'running', depth: 0, lines: [] });
    expect(stub.urls).toEqual(['/engine/stockfish-19-lite-single.js']);

    await print('info depth 1 multipv 1 score cp 20 pv e2e4');
    expect(result.current).toEqual({
      status: 'running',
      depth: 1,
      lines: [{ depth: 1, multipv: 1, score: { type: 'cp', value: 20 }, pv: ['e2e4'] }],
    });

    await print('info depth 2 multipv 1 score cp 25 pv e2e4 e7e5', 'bestmove e2e4 ponder e7e5');
    await advance(150);
    expect(result.current).toEqual({
      status: 'done',
      depth: 2,
      lines: [{ depth: 2, multipv: 1, score: { type: 'cp', value: 25 }, pv: ['e2e4', 'e7e5'] }],
    });
  });

  test('asks for one line and a depth that ends, unless told otherwise', async () => {
    engines();
    renderHook(() => useAnalysis(START, { enabled: true }));
    await advance();

    expect(stub.engines[0].sent).toEqual([
      'uci',
      'isready',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      GO,
    ]);
  });

  test('asks for the number of lines and the depth it is given', async () => {
    engines();
    renderHook(() => useAnalysis(START, { enabled: true, multipv: 3, depth: 12 }));
    await advance();

    expect(stub.engines[0].sent.slice(2)).toEqual([
      'setoption name MultiPV value 3',
      `position fen ${START}`,
      'go depth 12',
    ]);
  });

  test('a new position stops the search and starts another, on the same engine', async () => {
    const logged = vi.spyOn(console, 'error');
    let searches = 0;
    engines((command) => {
      if (command === 'stop') return ['bestmove e2e4'];
      if (!command.startsWith('go')) return undefined;
      searches += 1;
      return searches === 1
        ? ['info depth 1 multipv 1 score cp 10 pv e2e4'] // …and it goes on searching.
        : ['info depth 2 multipv 1 score cp 20 pv e7e5', 'bestmove e7e5'];
    });
    const { result, rerender } = renderHook(({ fen }) => useAnalysis(fen, { enabled: true }), {
      initialProps: { fen: START },
    });
    await advance();
    expect(result.current.lines.map((line) => line.pv)).toEqual([['e2e4']]);

    rerender({ fen: AFTER_E4 });
    // At once: nothing found for the old position is shown for the new one.
    expect(result.current).toEqual({ status: 'running', depth: 0, lines: [] });

    await advance(150);
    expect(result.current).toEqual({
      status: 'done',
      depth: 2,
      // Black is to move, so the engine's +20 is -20 for White.
      lines: [{ depth: 2, multipv: 1, score: { type: 'cp', value: -20 }, pv: ['e7e5'] }],
    });
    expect(logged).not.toHaveBeenCalled(); // Replacing a search is not a failure.
    expect(stub.engines).toHaveLength(1);
    expect(stub.engines[0].sent.slice(2)).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      GO,
      'stop',
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4}`,
      GO,
    ]);
  });

  test('an update that was waiting when the position changed is dropped', async () => {
    engines((command) => (command === 'stop' ? ['bestmove e2e4'] : undefined));
    const { result, rerender } = renderHook(({ fen }) => useAnalysis(fen, { enabled: true }), {
      initialProps: { fen: START },
    });
    await advance();
    await print('info depth 1 multipv 1 score cp 10 pv e2e4');
    await print('info depth 2 multipv 1 score cp 12 pv e2e4'); // Waits its turn, 150 ms later.

    rerender({ fen: AFTER_E4 });
    await advance();
    await print('info depth 1 multipv 1 score cp 30 pv e7e5');
    expect(result.current.lines.map((line) => line.pv)).toEqual([['e7e5']]);

    await advance(200);
    expect(result.current.status).toBe('running');
    expect(result.current.lines.map((line) => line.pv)).toEqual([['e7e5']]);
  });

  test('a new number of lines or a new depth restarts the search', async () => {
    engines((command) => (command === 'stop' ? ['bestmove e2e4'] : undefined));
    const { rerender } = renderHook(
      (options: { multipv: number; depth: number }) =>
        useAnalysis(START, { enabled: true, ...options }),
      { initialProps: { multipv: 1, depth: 12 } },
    );
    await advance();
    rerender({ multipv: 2, depth: 12 });
    await advance();
    rerender({ multipv: 2, depth: 16 });
    await advance();

    expect(stub.engines[0].sent.slice(2)).toEqual([
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 12',
      'stop',
      'setoption name MultiPV value 2',
      `position fen ${START}`,
      'go depth 12',
      'stop',
      'setoption name MultiPV value 2',
      `position fen ${START}`,
      'go depth 16',
    ]);
  });

  test('rendering again with nothing changed leaves the search alone', async () => {
    engines();
    const { rerender } = renderHook(({ fen }) => useAnalysis(fen, { enabled: true }), {
      initialProps: { fen: START },
    });
    await advance();
    rerender({ fen: START });
    await advance();

    expect(stub.engines[0].sent).toHaveLength(5);
  });

  test('a position with no legal move is done at once, with no lines', async () => {
    engines((command) =>
      command.startsWith('go') ? ['info depth 0 score mate 0', 'bestmove (none)'] : undefined,
    );
    const { result } = renderHook(() => useAnalysis(CHECKMATED, { enabled: true }));
    await advance();

    expect(result.current).toEqual({ status: 'done', depth: 0, lines: [] });
  });

  test('updates at most every 150 ms, with the latest lines', async () => {
    engines();
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useAnalysis(START, { enabled: true });
    });
    await advance();

    await print('info depth 1 multipv 1 score cp 10 pv e2e4');
    expect(result.current.depth).toBe(1); // The first lines are shown at once.
    const rendersAfterFirst = renders;

    await advance(50);
    await print('info depth 2 multipv 1 score cp 12 pv e2e4');
    await advance(50);
    await print('info depth 3 multipv 1 score cp 14 pv e2e4');
    await advance(49);
    expect(result.current.depth).toBe(1); // 149 ms after the first update.
    expect(renders).toBe(rendersAfterFirst);

    await advance(1);
    expect(result.current.depth).toBe(3); // Depth 2 was never shown.
    expect(renders).toBe(rendersAfterFirst + 1);

    await print('info depth 4 multipv 1 score cp 16 pv e2e4', 'bestmove e2e4');
    await advance(149);
    expect(result.current).toMatchObject({ status: 'running', depth: 3 });
    await advance(1);
    expect(result.current).toMatchObject({ status: 'done', depth: 4 });
    expect(renders).toBe(rendersAfterFirst + 2);
  });
});

describe('the engine of the page', () => {
  test('is shared by every component that analyses', async () => {
    engines((command) => (command === 'stop' ? ['bestmove e2e4'] : undefined));
    const first = renderHook(() => useAnalysis(START, { enabled: true }));
    const second = renderHook(() => useAnalysis(AFTER_E4, { enabled: true }));
    await advance();
    expect(stub.engines).toHaveLength(1);

    first.unmount();
    await advance();
    expect(stub.engines[0].terminated).toBe(false);
    expect(stub.engines[0].sent).toContain(`position fen ${AFTER_E4}`);

    second.unmount();
    await advance();
    expect(stub.engines[0].terminated).toBe(true);
  });

  test('is stopped when analysis is switched off, and a new one starts when it is switched on', async () => {
    engines();
    const { result, rerender } = renderHook(({ enabled }) => useAnalysis(START, { enabled }), {
      initialProps: { enabled: true },
    });
    await advance();
    await print('info depth 1 multipv 1 score cp 10 pv e2e4');
    expect(result.current.depth).toBe(1);

    rerender({ enabled: false });
    expect(result.current).toEqual({ status: 'off', depth: 0, lines: [] });
    await advance();
    expect(stub.engines[0].terminated).toBe(true);

    rerender({ enabled: true });
    // Nothing is left of what was shown before it was switched off.
    expect(result.current).toEqual({ status: 'loading', depth: 0, lines: [] });
    await advance();
    expect(stub.engines).toHaveLength(2);
    expect(result.current).toEqual({ status: 'running', depth: 0, lines: [] });
  });

  test('is stopped when the last component that used it is gone', async () => {
    engines();
    const { unmount } = renderHook(() => useAnalysis(START, { enabled: true }));
    await advance();
    unmount();
    await advance();

    expect(stub.engines[0].terminated).toBe(true);
  });

  test('an engine that is still starting when it is no longer needed is stopped once it has started', async () => {
    engines(() => []); // Not even `uci` is answered.
    const { unmount } = renderHook(() => useAnalysis(START, { enabled: true }));
    await advance();
    unmount();
    await print('uciok');
    await print('readyok');
    await advance();

    expect(stub.engines[0].terminated).toBe(true);
  });
});

describe('under React’s strict mode', () => {
  // In development, strict mode mounts every component, unmounts it and mounts it again.
  test('ends up with one running engine, and none when the component is gone', async () => {
    engines((command) => (command === 'stop' ? ['bestmove e2e4'] : undefined));
    const { result, unmount } = renderHook(() => useAnalysis(START, { enabled: true }), {
      wrapper: StrictMode,
    });
    await advance();
    await print('info depth 1 multipv 1 score cp 20 pv e2e4');

    expect(stub.engines.filter((engine) => !engine.terminated)).toHaveLength(1);
    expect(result.current).toMatchObject({ status: 'running', depth: 1 });

    unmount();
    await advance();
    expect(stub.engines.filter((engine) => !engine.terminated)).toHaveLength(0);
  });
});

describe('when the engine fails', () => {
  test('reports an error when it cannot start, and tries again for the next position', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let broken = true;
    engines((command) => {
      if (broken) return [];
      return command.startsWith('go') ? ['bestmove e7e5'] : undefined;
    });
    const { result, rerender } = renderHook(({ fen }) => useAnalysis(fen, { enabled: true }), {
      initialProps: { fen: START },
    });
    await advance();
    expect(result.current.status).toBe('loading');

    await act(async () => stub.engines[0].fail(new Error('the engine files did not load')));
    await advance();
    expect(result.current).toEqual({ status: 'error', depth: 0, lines: [] });
    // The reason is in the console for whoever looks into it; the page only shows a status.
    expect(logged).toHaveBeenCalledTimes(1);
    expect(logged.mock.calls[0]).toContainEqual(
      expect.objectContaining({ message: 'the engine files did not load' }),
    );

    broken = false;
    rerender({ fen: AFTER_E4 });
    expect(result.current.status).toBe('loading');
    await advance(150);
    expect(stub.engines).toHaveLength(2);
    expect(result.current.status).toBe('done');
  });

  test('reports an error when a search fails, and starts a new engine for the next position', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    engines((command) =>
      command.startsWith('go') ? ['info depth 1 multipv 1 score cp 10 pv e2e4'] : undefined,
    );
    const { result, rerender } = renderHook(({ fen }) => useAnalysis(fen, { enabled: true }), {
      initialProps: { fen: START },
    });
    await advance();
    expect(result.current.status).toBe('running');

    await act(async () => stub.engines[0].fail(new Error('the worker crashed')));
    await advance(150);
    expect(result.current).toEqual({ status: 'error', depth: 0, lines: [] });
    expect(stub.engines[0].terminated).toBe(true);
    expect(logged).toHaveBeenCalledTimes(1);
    expect(logged.mock.calls[0]).toContainEqual(
      expect.objectContaining({ message: 'the worker crashed' }),
    );

    rerender({ fen: AFTER_E4 });
    expect(result.current.status).toBe('loading');
    await advance();
    expect(stub.engines).toHaveLength(2);
    expect(result.current.status).toBe('running');
    expect(stub.engines[1].sent).toContain(`position fen ${AFTER_E4}`);
  });
});
