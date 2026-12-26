// Engines for tests. Nothing here is part of the site: import it from test files only.
import { createRequire } from 'node:module';
import { toError } from './engine';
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
  /** Reports that more of the engine's files has arrived, as a starting worker does. */
  progress(): void;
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
  let progressListener: (() => void) | null = null;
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
    onProgress(listener) {
      progressListener = listener;
    },
    onError(listener) {
      errorListener = listener;
    },
    terminate() {
      terminated = true;
    },
    emit,
    progress() {
      if (!terminated) progressListener?.();
    },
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
    /** Where the real engine script reports the download of its .wasm file. */
    private progressPort: { postMessage(message: unknown): void } | null = null;

    constructor(url: string | URL) {
      urls.push(String(url));
      engines.push(this.engine);
      this.engine.onLine((line) => this.dispatch('message', { data: line }));
      this.engine.onProgress?.(() =>
        this.progressPort?.postMessage({ percent: 0.5, loaded: 922986, total: 1845971 }),
      );
      this.engine.onError?.((error) =>
        this.dispatch('error', { message: error.message, preventDefault: () => undefined }),
      );
    }

    postMessage(message: unknown): void {
      if (typeof message === 'object' && message !== null && 'progressPort' in message) {
        this.progressPort = message.progressPort as typeof this.progressPort;
      } else {
        this.engine.send(String(message));
      }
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

/** What the engine script exports in Node, once its factory has been called. */
interface NodeEngine {
  listener?: (line: string) => void;
  processCommand(command: string): void;
}

/**
 * Runs the engine the site ships (`public/engine/`) inside this Node process, for tests and
 * checks that need its real answers. Every call starts an engine of its own.
 *
 * The engine searches on the calling thread, in short slices: a `go` command can print lines
 * before it returns, and timers and promises run between the slices. It prints why it refuses
 * an illegal position and then throws out of `send`; `Engine` turns that into a rejection.
 *
 * A command sent from inside the line listener waits until the engine has left the call it
 * is printing from, which may be the rest of a slice, as a command on its way to a worker
 * does: a `stop` sent from `onInfo` ends the search when the slice that is running is over.
 * If the engine throws at such a command, `send` has returned long before, and the
 * `onError` listener is told instead.
 */
export function createNodeTransport(): EngineTransport {
  const require = createRequire(import.meta.url);
  const file = require.resolve('../../public/engine/stockfish-19-lite-single.js');
  // The script keeps a single engine for each time it is loaded: load a fresh copy.
  delete require.cache[file];

  // While it loads and starts, the script takes the arguments of this process for engine
  // commands, sets the global `fetch` to null (in Node it reads its .wasm file from disk)
  // and adds a global XMLHttpRequest where there is none. Hide the arguments from it and
  // put the globals back, so that the rest of the process is left as it was.
  const scope = globalThis as { fetch?: unknown; XMLHttpRequest?: unknown };
  const argv = process.argv;
  const hadFetch = 'fetch' in scope;
  const fetchBefore = scope.fetch;
  const hadXhr = 'XMLHttpRequest' in scope;
  let engine: NodeEngine;
  process.argv = argv.slice(0, 2);
  try {
    engine = (require(file) as () => NodeEngine)();
  } finally {
    process.argv = argv;
    if (hadFetch) scope.fetch = fetchBefore;
    if (!hadXhr) delete scope.XMLHttpRequest;
  }

  let lineListener: ((line: string) => void) | null = null;
  let errorListener: ((error: Error) => void) | null = null;
  let terminated = false;

  // `send` does not pass a command on while the engine is printing a line: the engine
  // cannot take one there. What the command prints at once arrives glued to the line that
  // is being printed, so an `isready` sent in answer to `bestmove` was never seen to be
  // answered. And while it prints `bestmove` the engine still counts itself as searching:
  // it puts a `go` aside until the search is over but carries out a `stop` at once, so a
  // search sent in answer to `bestmove`, as `Engine` sends the next one, and aborted
  // straight away was never stopped. What is sent while the engine prints is held back
  // and handed over, in the order it was sent, in a microtask: by then the engine has
  // returned from the call it was printing in.
  /** How many of the engine's print calls are under way. */
  let printing = 0;
  /** The commands that are held back, oldest first. */
  const held: string[] = [];
  /** Whether the hand-over of the held commands has been asked for and has not begun. */
  let handOverDue = false;

  engine.listener = (line) => {
    printing += 1;
    try {
      lineListener?.(line);
    } finally {
      printing -= 1;
    }
  };

  const handOver = (): void => {
    handOverDue = false;
    for (let command = held.shift(); command !== undefined; command = held.shift()) {
      try {
        engine.processCommand(command);
      } catch (thrown) {
        // Whoever sent the command is no longer waiting for it to return, or to throw.
        errorListener?.(toError(thrown));
      }
    }
  };

  const terminate = (): void => {
    if (terminated) return;
    terminated = true;
    held.length = 0; // What was waiting for the engine is not given to it any more.
    // The engine cannot be unloaded. Ending a running search is what frees this thread, so
    // `stop`, which prints nothing by itself, goes to it at once.
    try {
      engine.processCommand('stop');
    } catch {
      // The engine program has exited already.
    }
  };

  return {
    send(command) {
      if (terminated) return;
      // `quit` makes the script end the whole Node process.
      if (command.trim() === 'quit') {
        terminate();
      } else if (printing > 0 || held.length > 0) {
        // Also behind commands that are waiting already, so that none overtakes another.
        held.push(command);
        if (!handOverDue) {
          handOverDue = true;
          queueMicrotask(handOver);
        }
      } else {
        engine.processCommand(command);
      }
    },
    onLine(listener) {
      lineListener = listener;
    },
    onError(listener) {
      errorListener = listener;
    },
    terminate,
  };
}
