// How long the learner has thought about a puzzle. It is shown and nothing else: it is not
// saved and changes no rating. It stands outside React so that only the figures are drawn anew
// each second, not the board, and so that it outlives a look at the list of themes.
//
//     const watch = createStopwatch();
//     watch.time(puzzle);       // 0 when this is another puzzle than before
//     watch.run(true);          // goes on; run(false) stops it
//     useSyncExternalStore(watch.subscribe, watch.seconds)

export interface Stopwatch {
  /** Whole seconds so far. */
  seconds(): number;
  /** Says what is timed. Something else than before starts at 0 and waits for `run`. */
  time(subject: unknown): void;
  run(running: boolean): void;
  /** Calls `listener` whenever `seconds` has changed. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
}

export function createStopwatch(): Stopwatch {
  const listeners = new Set<() => void>();
  let subject: unknown;
  /** Milliseconds up to the last stop. */
  let before = 0;
  /** When it was last started; null while it stands still. */
  let since: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const elapsed = () => before + (since === null ? 0 : performance.now() - since);

  /** Waits for the next full second, if anybody listens. */
  function schedule(): void {
    clearTimeout(timer);
    if (since === null || listeners.size === 0) return;
    timer = setTimeout(
      () => {
        for (const listener of [...listeners]) listener();
        schedule();
      },
      Math.ceil(1000 - (elapsed() % 1000)),
    );
  }

  return {
    seconds: () => Math.floor(elapsed() / 1000),
    time(next) {
      if (next === subject) return;
      subject = next;
      before = 0;
      since = null;
      schedule();
      for (const listener of [...listeners]) listener();
    },
    run(running) {
      if (running === (since !== null)) return;
      if (running) {
        since = performance.now();
      } else {
        before = elapsed();
        since = null;
      }
      schedule();
    },
    subscribe(listener) {
      listeners.add(listener);
      schedule();
      return () => {
        listeners.delete(listener);
        schedule();
      };
    },
  };
}

/** '00:09', '12:30', and '1:05:00' from an hour on. */
export function formatTime(seconds: number): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}
