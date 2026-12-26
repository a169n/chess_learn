// Several engines side by side, for work on many positions at once, such as reviewing a game.
import { abortError, Engine, isAbortError, type AnalysisResult, type SearchLimits } from './engine';

/** What a browser tells about the device it runs on. Every part can be missing. */
interface DeviceHints {
  hardwareConcurrency?: number;
  /** Memory in gigabytes, rounded down by the browser; Chromium only. */
  deviceMemory?: number;
  userAgent?: string;
  userAgentData?: { mobile?: boolean };
  maxTouchPoints?: number;
}

function isPhoneOrTablet(device: DeviceHints): boolean {
  if (device.userAgentData?.mobile) return true;
  const userAgent = device.userAgent ?? '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)) return true;
  // An iPad says it is a Mac; a Mac has no touch screen.
  return /Macintosh/.test(userAgent) && (device.maxTouchPoints ?? 0) > 1;
}

/**
 * How many engines this device can run side by side: 1 to 4. One processor core is left for
 * the page, each engine holds about 65 MB of memory, and a phone or tablet gets at most 2.
 */
export function recommendedPoolSize(): number {
  const device = (globalThis as { navigator?: DeviceHints }).navigator ?? {};
  const cores = device.hardwareConcurrency;
  let size = Math.min(4, Math.max(1, (typeof cores === 'number' && cores >= 1 ? cores : 2) - 1));
  if (typeof device.deviceMemory === 'number') {
    if (device.deviceMemory <= 2) size = 1;
    else if (device.deviceMemory <= 4) size = Math.min(size, 2);
  }
  if (isPhoneOrTablet(device)) size = Math.min(size, 2);
  return Math.floor(size);
}

export class EnginePool {
  private readonly factory: () => Promise<Engine>;
  /** One place for each engine. An engine is started when a run first needs it, and kept. */
  private readonly slots: (Promise<Engine> | null)[];
  /** For each run in progress, the way to cancel it. */
  private readonly runs = new Set<() => void>();

  /**
   * @param size How many engines to run side by side; by default what `recommendedPoolSize` says.
   * @param factory Starts one engine; by default the site's engine in a Web Worker.
   */
  constructor(
    size: number = recommendedPoolSize(),
    factory: () => Promise<Engine> = () => Engine.create(),
  ) {
    this.factory = factory;
    this.slots = new Array<Promise<Engine> | null>(Math.max(1, Math.floor(size) || 1)).fill(null);
  }

  /**
   * Searches every position and resolves with the results in the order of `fens`.
   * `onProgress` is called once for each position that is done. Rejects with an `AbortError`
   * when `signal` aborts or the pool is terminated, and with the error when a search fails.
   * When some engines cannot start, the others do all the work.
   */
  async analyseMany(
    fens: string[],
    options: SearchLimits & { multipv?: number },
    onProgress?: (done: number, total: number) => void,
    signal?: AbortSignal,
  ): Promise<AnalysisResult[]> {
    if (signal?.aborted) throw abortError();
    const total = fens.length;
    const results = new Array<AnalysisResult>(total);
    if (total === 0) return results;

    const { depth, nodes, movetime, multipv } = options;
    // Stops the searches of this run: when it is cancelled and when one of them fails.
    const stopper = new AbortController();
    // Resolves when the run is over one way or another, for engines that are still starting.
    let finish = (): void => undefined;
    const finished = new Promise<null>((resolve) => {
      finish = () => resolve(null);
    });
    const stop = (): void => {
      stopper.abort();
      finish();
    };
    let cancelled = false;
    const cancel = (): void => {
      cancelled = true;
      stop();
    };
    signal?.addEventListener('abort', cancel, { once: true });
    this.runs.add(cancel);

    let next = 0;
    let done = 0;
    const failures: unknown[] = [];
    const startFailures: unknown[] = [];

    // Each engine takes the next position that nobody has taken, until none is left.
    const work = async (slot: number): Promise<void> => {
      const started = this.engineAt(slot);
      let engine: Engine | null;
      try {
        engine = await Promise.race([started, finished]);
      } catch (error) {
        startFailures.push(error);
        return;
      }
      if (!engine) return; // The run was over before this engine had started.
      while (next < total && !stopper.signal.aborted) {
        const index = next++;
        try {
          results[index] = await engine.analyse(fens[index], {
            depth,
            nodes,
            movetime,
            multipv,
            signal: stopper.signal,
          });
        } catch (error) {
          // An engine that failed is not used again: the next run starts another in its place.
          if (!isAbortError(error)) this.discard(slot, started);
          throw error;
        }
        done += 1;
        if (done === total) finish();
        onProgress?.(done, total);
      }
    };

    const workers = Array.from({ length: Math.min(this.slots.length, total) }, (_, slot) =>
      work(slot).catch((error: unknown) => {
        failures.push(error);
        stop();
      }),
    );
    try {
      await Promise.all(workers);
    } finally {
      signal?.removeEventListener('abort', cancel);
      this.runs.delete(cancel);
    }

    if (cancelled) throw abortError();
    if (failures.length > 0) throw failures[0];
    if (done < total) throw startFailures[0] ?? new Error('No chess engine could be started');
    return results;
  }

  /**
   * Cancels every run in progress and stops every engine, also those still starting.
   * The pool can be used again: a later run starts new engines.
   */
  terminate(): void {
    for (const cancel of [...this.runs]) cancel();
    this.slots.forEach((started, slot) => {
      if (started) this.discard(slot, started);
    });
  }

  private engineAt(slot: number): Promise<Engine> {
    let started = this.slots[slot];
    if (!started) {
      // Inside an async function, so that a factory that throws gives a rejected promise.
      const engine = (async () => this.factory())();
      started = engine;
      this.slots[slot] = engine;
      // An engine that could not start leaves its place free, to be tried again.
      engine.catch(() => {
        if (this.slots[slot] === engine) this.slots[slot] = null;
      });
    }
    return started;
  }

  private discard(slot: number, started: Promise<Engine>): void {
    if (this.slots[slot] === started) this.slots[slot] = null;
    started.then(
      (engine) => engine.terminate(),
      () => undefined,
    );
  }
}
