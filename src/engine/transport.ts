// How commands reach the engine and how its output comes back. The engine itself is a
// program that reads UCI commands and prints lines; a transport carries both ways.
import { withBase } from '@/lib/paths';

export interface EngineTransport {
  /** Sends one UCI command. */
  send(command: string): void;
  /** Sets the function that receives the engine's output, one line at a time. */
  onLine(listener: (line: string) => void): void;
  /**
   * Sets the function that is told, while the engine is starting, each time more of its
   * files has arrived. A transport that cannot tell leaves this out.
   */
  onProgress?(listener: () => void): void;
  /**
   * Sets the function that is told when the engine can no longer be used: its files did not
   * load, or it crashed. A transport that cannot fail leaves this out.
   */
  onError?(listener: (error: Error) => void): void;
  /** Stops the engine and frees what it holds. */
  terminate(): void;
}

/** A program of one instruction with a vector: the engine is made of many of them. */
const VECTORS = [
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15,
  253, 98, 11,
];

/** Whether this browser can run the engine at all. Safari can from version 16.4. */
export function engineRuns(): boolean {
  return typeof WebAssembly === 'object' && WebAssembly.validate(new Uint8Array(VECTORS));
}

/**
 * Runs the engine in a Web Worker, which is how the site uses it. `url` is the engine script;
 * by default the one in `public/engine/`. The script fetches its `.wasm` file from beside
 * itself, so both load under any base path.
 */
export function createWorkerTransport(
  url: string = withBase('engine/stockfish-19-lite-single.js'),
): EngineTransport {
  // Such a browser says nothing when the engine does not start: it would be waited for.
  if (!engineRuns()) throw new Error('This browser cannot run the chess engine');
  const worker = new Worker(url);
  let lineListener: ((line: string) => void) | null = null;
  let progressListener: (() => void) | null = null;
  let errorListener: ((error: Error) => void) | null = null;
  let failure: Error | null = null;

  // The engine script reports the download of its .wasm file to a port it is given. That is
  // the only sign of life it gives before it has started: when the file cannot be loaded,
  // the worker neither answers nor fails. Progress tells a slow start from a dead one.
  const progress = new MessageChannel();
  progress.port1.onmessage = () => progressListener?.();
  worker.postMessage({ progressPort: progress.port2 }, [progress.port2]);

  worker.addEventListener('message', (event: MessageEvent<unknown>) => {
    // The engine posts one printed line per message; splitting costs nothing and keeps a
    // message with several lines from being read as one.
    for (const line of String(event.data).split('\n')) lineListener?.(line);
  });

  // Fires when the script itself cannot be loaded, and when the engine throws.
  worker.addEventListener('error', (event: ErrorEvent) => {
    event.preventDefault(); // It is reported through onError, not as an uncaught page error.
    failure = new Error(event.message || 'The chess engine could not be loaded or stopped working');
    errorListener?.(failure);
  });

  return {
    send: (command) => worker.postMessage(command),
    onLine: (listener) => {
      lineListener = listener;
    },
    onProgress: (listener) => {
      progressListener = listener;
    },
    onError: (listener) => {
      errorListener = listener;
      if (failure) listener(failure); // It failed before anyone was listening.
    },
    terminate: () => worker.terminate(),
  };
}
