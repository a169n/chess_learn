// Live analysis of one position for a React component: the engine's lines as they come.
// This is the only file in src/engine that needs React and a browser.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { DEFAULT_DEPTH, Engine } from './engine';
import type { InfoLine } from './uci';

export interface LiveAnalysis {
  /**
   * `off`: not enabled, or no position. `loading`: the engine is starting. `running`: it is
   * searching. `done`: it has reached the depth, or the position has no legal move.
   * `error`: it could not start or it stopped working.
   */
  status: 'off' | 'loading' | 'running' | 'done' | 'error';
  /** The depth of the lines; 0 while there are none. */
  depth: number;
  /** The lines found so far, best first, scores from White's side. */
  lines: InfoLine[];
}

const OFF: LiveAnalysis = { status: 'off', depth: 0, lines: [] };
const LOADING: LiveAnalysis = { status: 'loading', depth: 0, lines: [] };
const STARTED: LiveAnalysis = { status: 'running', depth: 0, lines: [] };
const FAILED: LiveAnalysis = { status: 'error', depth: 0, lines: [] };

/** The least time between two updates of what the hook returns, in milliseconds. */
const UPDATE_INTERVAL = 150;

// The page has one engine for live analysis, however many components use it. It starts with
// the first search and is stopped when no component has analysis switched on any more.
let engine: Promise<Engine> | null = null;
let engineReady = false;
let users = 0;
const watchers = new Set<() => void>();

function setEngineReady(ready: boolean): void {
  if (engineReady === ready) return;
  engineReady = ready;
  watchers.forEach((watcher) => watcher());
}

function watchEngine(watcher: () => void): () => void {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
}

function startEngine(): Promise<Engine> {
  if (!engine) {
    const starting = Engine.create();
    engine = starting;
    starting.then(
      () => {
        if (engine === starting) setEngineReady(true);
      },
      () => {
        // It could not start. The next search tries again.
        if (engine === starting) engine = null;
      },
    );
  }
  return engine;
}

/** Stops an engine, also when it is still starting, and forgets it if it is the page's engine. */
function dropEngine(target: Promise<Engine>): void {
  if (engine === target) {
    engine = null;
    setEngineReady(false);
  }
  target.then(
    (started) => started.terminate(),
    () => undefined,
  );
}

/**
 * Passes values on at most once every `interval` milliseconds: the first at once, and after
 * that the latest one when the interval is over.
 */
function throttle<T>(interval: number, pass: (value: T) => void) {
  let passedAt = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting: { value: T } | null = null;
  return {
    push(value: T): void {
      // Never more than `interval`, even if the clock was set back in the meantime.
      const wait = Math.min(interval, passedAt + interval - Date.now());
      if (wait <= 0 && timer === undefined) {
        passedAt = Date.now();
        pass(value);
        return;
      }
      waiting = { value };
      timer ??= setTimeout(
        () => {
          timer = undefined;
          const latest = waiting;
          waiting = null;
          if (latest) {
            passedAt = Date.now();
            pass(latest.value);
          }
        },
        Math.max(0, wait),
      );
    },
    cancel(): void {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      waiting = null;
    },
  };
}

/**
 * Analyses `fen` with the page's engine while `enabled` is true and returns what the engine
 * has found so far. A new position, number of lines or depth stops the search and starts
 * another. The returned value changes at most every 150 ms.
 *
 * @param options.multipv How many lines to look for. Default 1.
 * @param options.depth The depth to search to. Default 20.
 */
export function useAnalysis(
  fen: string | null,
  options: { enabled: boolean; multipv?: number; depth?: number },
): LiveAnalysis {
  const { enabled } = options;
  const multipv = options.multipv ?? 1;
  const depth = options.depth ?? DEFAULT_DEPTH;
  // What is being asked for. What the engine found is shown only for the same question.
  const key = enabled && fen !== null ? `${multipv} ${depth} ${fen}` : null;
  const [found, setFound] = useState<{ key: string; analysis: LiveAnalysis } | null>(null);
  const ready = useSyncExternalStore(
    watchEngine,
    () => engineReady,
    () => false,
  );

  // Switched off: forget what was found, so that switching on again starts afresh.
  if (key === null && found !== null) setFound(null);

  // This component is one of the engine's users for as long as analysis is switched on.
  useEffect(() => {
    if (!enabled) return;
    users += 1;
    return () => {
      users -= 1;
      if (users === 0 && engine) dropEngine(engine);
    };
  }, [enabled]);

  useEffect(() => {
    if (key === null || fen === null) return;
    const controller = new AbortController();
    const show = throttle(UPDATE_INTERVAL, (analysis: LiveAnalysis) => {
      setFound({ key, analysis });
    });
    const starting = startEngine();
    starting
      .then((started) =>
        started.analyse(fen, {
          depth,
          multipv,
          signal: controller.signal,
          onInfo: (lines) => show.push({ status: 'running', depth: lines[0].depth, lines }),
        }),
      )
      .then((result) => show.push({ status: 'done', depth: result.depth, lines: result.lines }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return; // This search was replaced or switched off.
        // The engine did not start or stopped working. It is not used again: the next
        // search starts a new one. The page shows only a status, so say why in the console.
        console.error('The chess engine failed:', error);
        dropEngine(starting);
        show.cancel();
        setFound({ key, analysis: FAILED });
      });
    return () => {
      controller.abort();
      show.cancel();
    };
  }, [key, fen, depth, multipv]);

  if (key === null) return OFF;
  if (found?.key === key) return found.analysis;
  return ready ? STARTED : LOADING;
}
