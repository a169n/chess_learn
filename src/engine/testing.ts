// Engines for tests. Nothing here is part of the site: import it from test files only.
import type { EngineTransport } from './transport';

/**
 * What a scripted engine prints in answer to one command. Returning nothing gives the default
 * answer: `uciok` to `uci`, `readyok` to `isready`, silence to everything else.
 * Return `[]` to stay silent where there is a default.
 */
export type FakeScript = (command: string) => string[] | undefined | void;

export interface FakeTransport extends EngineTransport {
  /** Every command sent so far, oldest first. */
  readonly sent: string[];
  /** Commands (`> go depth 5`) and printed lines (`< bestmove e2e4`) in the order they happened. */
  readonly log: string[];
  /** Whether `terminate` was called. */
  readonly terminated: boolean;
  /** Prints a line now, as if the engine had written it. */
  emit(line: string): void;
  /** Breaks the engine, the way a worker that did not load or that crashed does. */
  fail(error: Error): void;
}

const DEFAULT_ANSWERS: Record<string, string[]> = {
  uci: ['id name Fake engine', 'uciok'],
  isready: ['readyok'],
};

/**
 * A transport with a scripted engine behind it, for unit tests.
 *
 * The lines the script returns arrive later, one per microtask, as a worker's messages do.
 * With `sync` they arrive while the command is still being sent, as they can from the engine
 * running in Node (see `createNodeTransport`).
 */
export function createFakeTransport(
  script: FakeScript = () => undefined,
  options: { sync?: boolean } = {},
): FakeTransport {
  const sent: string[] = [];
  const log: string[] = [];
  const queue: string[] = [];
  let draining = false;
  let terminated = false;
  let lineListener: ((line: string) => void) | null = null;
  let errorListener: ((error: Error) => void) | null = null;

  const emit = (line: string): void => {
    if (terminated) return;
    log.push(`< ${line}`);
    lineListener?.(line);
  };

  const drain = (): void => {
    const line = queue.shift();
    if (line === undefined) {
      draining = false;
      return;
    }
    emit(line);
    queueMicrotask(drain);
  };

  return {
    sent,
    log,
    get terminated() {
      return terminated;
    },
    send(command) {
      sent.push(command);
      log.push(`> ${command}`);
      if (terminated) return;
      const lines = script(command) ?? DEFAULT_ANSWERS[command] ?? [];
      if (options.sync) {
        lines.forEach(emit);
      } else {
        queue.push(...lines);
        if (!draining && queue.length > 0) {
          draining = true;
          queueMicrotask(drain);
        }
      }
    },
    onLine(listener) {
      lineListener = listener;
    },
    onError(listener) {
      errorListener = listener;
    },
    terminate() {
      terminated = true;
    },
    emit,
    fail(error) {
      if (!terminated) errorListener?.(error);
    },
  };
}

/**
 * A script for an engine that answers every search at once. `answer` is given the position
 * being searched and the `go` command, and returns everything the engine prints for that
 * search, ending with a `bestmove` line.
 */
export function answerSearches(answer: (fen: string, go: string) => string[]): FakeScript {
  let fen = '';
  return (command) => {
    if (command.startsWith('position fen ')) fen = command.slice('position fen '.length);
    return command.startsWith('go') ? answer(fen, command) : undefined;
  };
}

export interface EngineWorkerStub {
  /** One scripted engine for each worker the code under test has started, oldest first. */
  readonly engines: FakeTransport[];
  /** The script URL each of those workers was started with. */
  readonly urls: string[];
  /** Puts back whatever `Worker` was before. */
  restore(): void;
}

/**
 * Replaces the browser's `Worker` with scripted engines, for tests of code that starts the
 * engine by itself: `Engine.create()` without a transport, `EnginePool`, `useAnalysis`, pages.
 * Each `new Worker(url)` gets its own engine running `script`. Call `restore()` after the test.
 */
export function stubEngineWorker(script?: FakeScript): EngineWorkerStub {
  const engines: FakeTransport[] = [];
  const urls: string[] = [];

  // The part of the Worker interface that the worker transport uses.
  class ScriptedWorker {
    private readonly engine = createFakeTransport(script);
    private readonly listeners: Record<string, Set<(event: unknown) => void>> = {
      message: new Set(),
      error: new Set(),
    };

    constructor(url: string | URL) {
      urls.push(String(url));
      engines.push(this.engine);
      this.engine.onLine((line) => this.dispatch('message', { data: line }));
      this.engine.onError?.((error) =>
        this.dispatch('error', { message: error.message, preventDefault: () => undefined }),
      );
    }

    postMessage(message: unknown): void {
      this.engine.send(String(message));
    }

    addEventListener(type: string, listener: (event: unknown) => void): void {
      this.listeners[type]?.add(listener);
    }

    removeEventListener(type: string, listener: (event: unknown) => void): void {
      this.listeners[type]?.delete(listener);
    }

    terminate(): void {
      this.engine.terminate();
    }

    private dispatch(type: string, event: unknown): void {
      for (const listener of this.listeners[type] ?? []) listener(event);
    }
  }

  const scope = globalThis as { Worker?: unknown };
  const hadWorker = 'Worker' in scope;
  const previous = scope.Worker;
  scope.Worker = ScriptedWorker;
  return {
    engines,
    urls,
    restore() {
      if (hadWorker) scope.Worker = previous;
      else delete scope.Worker;
    },
  };
}
