import { afterEach, describe, expect, test, vi } from 'vitest';
import { stubEngineWorker, type EngineWorkerStub } from './testing';
import { createWorkerTransport } from './transport';

/** Lets everything that is already due happen: promise callbacks and the fake engine's lines. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

let stub: EngineWorkerStub | undefined;

afterEach(() => {
  stub?.restore();
  stub = undefined;
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('createWorkerTransport', () => {
  test('starts the engine script from the engine folder of the site', () => {
    stub = stubEngineWorker();
    createWorkerTransport();

    expect(stub.urls).toEqual(['/engine/stockfish-19-lite-single.js']);
  });

  test('starts it under the base path when the site has one', async () => {
    // The base path is read once, when the paths module loads, so load fresh copies.
    vi.stubEnv('BASE_URL', '/chess_learn/');
    vi.resetModules();
    stub = stubEngineWorker();
    const underBase = await import('./transport');
    underBase.createWorkerTransport();

    expect(stub.urls).toEqual(['/chess_learn/engine/stockfish-19-lite-single.js']);
  });

  test('starts another script when given its URL', () => {
    stub = stubEngineWorker();
    createWorkerTransport('/elsewhere/engine.js');

    expect(stub.urls).toEqual(['/elsewhere/engine.js']);
  });

  test('passes commands to the worker and its output back, one line at a time', async () => {
    stub = stubEngineWorker((command) => (command === 'isready' ? ['readyok'] : undefined));
    const transport = createWorkerTransport();
    const lines: string[] = [];
    transport.onLine((line) => lines.push(line));
    transport.send('isready');
    await flush();

    expect(stub.engines[0].sent).toEqual(['isready']);
    expect(lines).toEqual(['readyok']);

    stub.engines[0].emit('info depth 1 score cp 1 pv e2e4\nbestmove e2e4');
    expect(lines).toEqual(['readyok', 'info depth 1 score cp 1 pv e2e4', 'bestmove e2e4']);
  });

  test('passes on that more of the engine has been downloaded', async () => {
    // The engine script reports the download of its .wasm file to a port it is given.
    stub = stubEngineWorker();
    const transport = createWorkerTransport();
    let signs = 0;
    transport.onProgress?.(() => {
      signs += 1;
    });
    stub.engines[0].progress();
    stub.engines[0].progress();
    await flush();

    expect(signs).toBe(2);
    expect(stub.engines[0].sent).toEqual([]); // The port is not sent to the engine as a command.
    transport.terminate();
  });

  test('reports a worker that failed', () => {
    stub = stubEngineWorker();
    const transport = createWorkerTransport();
    const errors: Error[] = [];
    transport.onError?.((error) => errors.push(error));
    stub.engines[0].fail(new Error('Uncaught NetworkError: the script did not load'));

    expect(errors).toHaveLength(1);
    expect(errors[0]).toBeInstanceOf(Error);
    expect(errors[0].message).toContain('the script did not load');
  });

  test('gives a failure without a message one that can be shown', () => {
    stub = stubEngineWorker();
    const transport = createWorkerTransport();
    const errors: Error[] = [];
    transport.onError?.((error) => errors.push(error));
    stub.engines[0].fail(new Error(''));

    expect(errors[0].message).not.toBe('');
  });

  test('reports a failure that happened before anyone was listening', () => {
    stub = stubEngineWorker();
    const transport = createWorkerTransport();
    stub.engines[0].fail(new Error('the script did not load'));
    const errors: Error[] = [];
    transport.onError?.((error) => errors.push(error));

    expect(errors.map((error) => error.message)).toEqual(['the script did not load']);
  });

  test('terminate stops the worker', () => {
    stub = stubEngineWorker();
    const transport = createWorkerTransport();
    transport.terminate();

    expect(stub.engines[0].terminated).toBe(true);
  });
});
