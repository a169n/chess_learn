// The chess engine as the rest of the site uses it: start it, ask it about a position,
// get its lines of play and its best move back. One search runs at a time.
import { toWhite } from './score';
import { createWorkerTransport, type EngineTransport } from './transport';
import { parseBestMove, parseInfo, type InfoLine } from './uci';

export interface SearchLimits {
  depth?: number;
  nodes?: number;
  /** Thinking time in milliseconds. */
  movetime?: number;
}

export interface AnalyseOptions extends SearchLimits {
  /** How many lines of play to look for. Default 1. */
  multipv?: number;
  /**
   * Called while the search runs, each time the engine has reported a full set of lines:
   * best first, scores from White's side.
   */
  onInfo?: (lines: InfoLine[]) => void;
  /** Aborting it stops the search; the promise then rejects with an `AbortError`. */
  signal?: AbortSignal;
}

export interface AnalysisResult {
  /** The position that was searched, exactly as it was given. */
  fen: string;
  /**
   * The lines from the last depth the engine finished, best first, scores from White's side.
   * Empty when the position has no legal move.
   */
  lines: InfoLine[];
  /**
   * The move the engine chose, or null when the position has no legal move. It is not always
   * the first move of the first line: with a time or node limit the engine may have found it
   * at a depth it did not finish, and an engine whose strength is limited (`Skill Level`,
   * `UCI_LimitStrength`) plays weaker moves than the one it thinks best.
   */
  bestmove: string | null;
  /** The depth the lines were found at; 0 when there are none. */
  depth: number;
}

/** The depth a search runs to when it is given no limit at all, so that every search ends. */
export const DEFAULT_DEPTH = 20;

/**
 * How long a starting engine may show no sign of life before it is given up, in milliseconds.
 * A worker whose .wasm file cannot be loaded neither answers nor fails: it stays silent.
 */
const START_PATIENCE = 30_000;

/** Stockfish starts a line with this when it cannot carry out a command, such as an illegal position. */
const REFUSAL = 'info string CRITICAL ERROR:';

/** A search the engine is working on, or was working on until its caller gave up. */
interface Search {
  /** The position as the caller gave it. */
  fen: string;
  /** The position as it is sent to the engine. */
  position: string;
  turn: 'w' | 'b';
  onInfo?: (lines: InfoLine[]) => void;
  resolve(result: AnalysisResult): void;
  reject(reason: unknown): void;
  /** `go` was sent: the engine is busy until it prints `bestmove`. */
  going: boolean;
  /** The caller has its answer already (an abort or an error); the rest of the output is thrown away. */
  abandoned: boolean;
  /** The lines of the round the engine is printing now, by line number. */
  round: Map<number, InfoLine>;
  /** The highest line number seen so far: a round is complete when it has that many lines. */
  width: number;
  /** The last complete round. */
  lines: InfoLine[];
}

/** Something that needs the engine to itself: a search, a new game, an option. */
interface Job {
  /** Starts the job. It must call `release()` when the engine is free again. */
  run(): void;
  /** Called instead of `run` when the engine stopped for good before the job's turn came. */
  reject(error: Error): void;
}

/** What a search rejects with when it was aborted or its engine was stopped. */
export function abortError(message = 'The search was aborted'): DOMException {
  return new DOMException(message, 'AbortError');
}

/** Whether a rejection means "aborted", which a caller that aborted on purpose can ignore. */
export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

/** What the engine threw, as an `Error`: when its program exits, it throws a plain object. */
export function toError(thrown: unknown): Error {
  if (thrown instanceof Error) return thrown;
  const message =
    typeof thrown === 'object' && thrown !== null && 'message' in thrown ? thrown.message : thrown;
  return new Error(`The engine stopped: ${String(message)}`);
}

/** Text on one line, so that it stays inside the command it is put into. */
function oneLine(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * A position given as its first field alone is White to move, as everywhere on the site.
 * The engine refuses a FEN that does not say whose move it is.
 */
function completeFen(fen: string): string {
  return fen.includes(' ') ? fen : `${fen} w - - 0 1`;
}

function wholeNumber(value: number | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : null;
}

function goCommand(limits: SearchLimits): string {
  const parts: string[] = [];
  for (const name of ['depth', 'nodes', 'movetime'] as const) {
    const value = wholeNumber(limits[name]);
    if (value !== null) parts.push(`${name} ${value}`);
  }
  return parts.length > 0 ? `go ${parts.join(' ')}` : `go depth ${DEFAULT_DEPTH}`;
}

export class Engine {
  private readonly transport: EngineTransport;
  /** The search the engine is busy with, if any. */
  private search: Search | null = null;
  /** The reply a command is waiting for (`uciok`, `readyok`). */
  private awaited: { reply: string; resolve(): void; reject(error: Error): void } | null = null;
  /** Why the engine can no longer be used, once that is so. */
  private failure: Error | null = null;
  /** What the engine said when it refused the command it was last given. */
  private refusal: Error | null = null;
  private readonly jobs: Job[] = [];
  private busy = false;
  private pumping = false;
  /** Runs out when a starting engine has been silent for too long. */
  private startTimer: ReturnType<typeof setTimeout> | undefined;
  private starting = false;

  private constructor(transport: EngineTransport) {
    this.transport = transport;
    transport.onLine((line) => this.handleLine(line));
    transport.onProgress?.(() => this.signOfLife());
    transport.onError?.((error) => this.fail(this.refusal ?? error));
  }

  /**
   * Starts an engine: sends `uci`, waits for `uciok`, then `isready` and `readyok`.
   * Without a transport it runs in a Web Worker. Rejects when the engine cannot be started,
   * also when it stays silent: its files are waited for as long as they keep arriving.
   */
  static async create(options: { transport?: EngineTransport } = {}): Promise<Engine> {
    const engine = new Engine(options.transport ?? createWorkerTransport());
    engine.starting = true;
    engine.signOfLife();
    await engine.exchange('uci', 'uciok');
    await engine.exchange('isready', 'readyok');
    engine.starting = false;
    clearTimeout(engine.startTimer);
    return engine;
  }

  /** Sets an engine option. It applies to every search asked for after this call. */
  setOption(name: string, value: string | number | boolean): void {
    this.enqueue({
      run: () => {
        this.send(`setoption name ${oneLine(name)} value ${oneLine(String(value))}`);
        this.release();
      },
      reject: () => undefined, // The engine is gone: there is nothing left to set.
    });
  }

  /** Makes the engine forget what it learned from earlier positions. */
  newGame(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.enqueue({
        run: () => {
          this.send('ucinewgame');
          this.exchange('isready', 'readyok').then(() => {
            resolve();
            this.release();
          }, reject);
        },
        reject,
      });
    });
  }

  /**
   * Searches a position, given as a FEN (its first field alone is read as White to move).
   * Searches run one at a time, in the order they were asked for.
   *
   * Rejects with an `AbortError` when `signal` aborts or the engine is terminated, and with
   * an `Error` when the engine stops working or refuses the position. It refuses positions
   * that are not legal chess, such as one without kings or one where the side that has just
   * moved is in check. The engine program exits when it does, so this engine cannot be used
   * again: start another.
   */
  analyse(fen: string, options: AnalyseOptions): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
      const { signal } = options;
      if (signal?.aborted) {
        reject(abortError());
        return;
      }
      // Before the search takes its place in the queue: if `fen` is not text, this throws
      // and the promise rejects without anything having been asked of the engine.
      const position = completeFen(oneLine(fen));

      let search: Search | null = null;
      let waiting = true;
      const onAbort = (): void => {
        if (search) {
          this.abandon(search, abortError());
        } else if (waiting) {
          // Its turn has not come: nothing was sent, so there is nothing to stop.
          waiting = false;
          reject(abortError());
        }
      };
      const stopListening = (): void => signal?.removeEventListener('abort', onAbort);
      signal?.addEventListener('abort', onAbort, { once: true });

      this.enqueue({
        run: () => {
          if (!waiting) {
            this.release();
            return;
          }
          waiting = false;
          search = {
            fen,
            position,
            turn: position.split(' ')[1] === 'b' ? 'b' : 'w',
            onInfo: options.onInfo,
            resolve: (result) => {
              stopListening();
              resolve(result);
            },
            reject: (reason) => {
              stopListening();
              reject(reason);
            },
            going: false,
            abandoned: false,
            round: new Map(),
            width: 0,
            lines: [],
          };
          this.begin(search, options);
        },
        reject: (error) => {
          if (!waiting) return;
          waiting = false;
          stopListening();
          reject(error);
        },
      });
    });
  }

  /** Stops the engine for good. Searches that are running or waiting reject with an `AbortError`. */
  terminate(): void {
    this.fail(abortError('The engine was stopped'));
  }

  private begin(search: Search, options: AnalyseOptions): void {
    this.search = search;
    this.refusal = null;
    const setUp = [
      `setoption name MultiPV value ${wholeNumber(options.multipv) ?? 1}`,
      `position fen ${search.position}`,
    ];
    for (const command of setUp) {
      this.send(command);
      // The engine's answer can arrive while the command is being sent.
      if (this.search !== search) return; // It stopped for good: fail() has seen to everything.
      if (search.abandoned) {
        // It refused the position, and no search was started: there is nothing to wait for.
        this.search = null;
        this.release();
        return;
      }
    }
    search.going = true;
    this.send(goCommand(options));
  }

  /** A starting engine has shown that it is alive: it printed something, or its files are arriving. */
  private signOfLife(): void {
    if (!this.starting) return;
    clearTimeout(this.startTimer);
    this.startTimer = setTimeout(() => {
      this.fail(new Error('The chess engine did not start: its files may not have loaded'));
    }, START_PATIENCE);
  }

  private handleLine(raw: string): void {
    if (this.failure) return;
    this.signOfLife();
    const line = raw.trim();

    if (line.startsWith(REFUSAL)) {
      const text = line.slice(REFUSAL.length).trim();
      const reason = /Reason:\s*(.+)$/.exec(text)?.[1] ?? text;
      this.refusal = new Error(`The engine refused a command: ${reason}`);
      if (this.search) this.abandon(this.search, this.refusal);
      return;
    }

    const awaited = this.awaited;
    if (awaited && line === awaited.reply) {
      this.awaited = null;
      awaited.resolve();
      return;
    }

    // Only what comes between `go` and that search's `bestmove` belongs to the search.
    const search = this.search;
    if (!search?.going) return;
    const best = parseBestMove(line);
    if (best) {
      this.finish(search, best.bestmove);
    } else if (!search.abandoned) {
      const info = parseInfo(line);
      if (info) this.collect(search, info);
    }
  }

  /**
   * Adds a line to the round the engine is printing. The engine prints its lines in rounds,
   * line 1 to line N, and only a whole round is a consistent answer: in the middle of one,
   * the same move can still stand in an old line and already in a new one.
   */
  private collect(search: Search, info: InfoLine): void {
    const line: InfoLine = { ...info, score: toWhite(info.score, search.turn) };
    if (search.round.has(line.multipv)) search.round = new Map(); // A new round has begun.
    search.round.set(line.multipv, line);
    search.width = Math.max(search.width, line.multipv);
    if (search.round.size < search.width) return;

    const lines = [...search.round.values()].sort((a, b) => a.multipv - b.multipv);
    // A round with a bound in it comes from a depth the engine did not finish: the score is
    // not exact and the line is cut short. The last finished depth is the better answer,
    // unless there is none yet.
    if (search.lines.length > 0 && lines.some((each) => each.bound)) return;
    search.lines = lines;
    if (!search.onInfo) return;
    try {
      search.onInfo([...lines]);
    } catch (error) {
      this.abandon(search, error);
    }
  }

  private finish(search: Search, bestmove: string | null): void {
    this.search = null;
    if (!search.abandoned) {
      // Without a legal move there is no line to play, whatever was printed.
      const lines = bestmove === null ? [] : search.lines;
      const depth = lines.reduce((deepest, line) => Math.max(deepest, line.depth), 0);
      search.resolve({ fen: search.fen, lines, bestmove, depth });
    }
    this.release();
  }

  /**
   * Gives the caller its answer now. The engine may still be searching, so it is told to
   * stop; what it prints until its `bestmove` is thrown away, and only then is it free.
   */
  private abandon(search: Search, reason: unknown): void {
    if (search.abandoned) return;
    search.abandoned = true;
    search.reject(reason);
    if (search.going && this.search === search) this.send('stop');
  }

  /** The engine cannot be used any more: everything running or waiting is rejected. */
  private fail(error: Error): void {
    if (this.failure) return;
    this.failure = error;
    this.starting = false;
    clearTimeout(this.startTimer);
    const awaited = this.awaited;
    this.awaited = null;
    awaited?.reject(error);
    const search = this.search;
    this.search = null;
    if (search && !search.abandoned) {
      search.abandoned = true;
      search.reject(error);
    }
    try {
      this.transport.terminate();
    } catch {
      // It is being thrown away either way.
    }
    this.release();
  }

  private send(command: string): void {
    if (this.failure) return;
    try {
      this.transport.send(command);
    } catch (thrown) {
      this.fail(this.refusal ?? toError(thrown));
    }
  }

  /** Sends a command and waits for the one-word reply that ends its answer. */
  private exchange(command: string, reply: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.failure) {
        reject(this.failure);
        return;
      }
      this.awaited = { reply, resolve, reject };
      this.send(command);
    });
  }

  private enqueue(job: Job): void {
    this.jobs.push(job);
    this.pump();
  }

  private release(): void {
    this.busy = false;
    this.pump();
  }

  /**
   * Starts waiting jobs for as long as the engine is free. This is a loop and not a chain of
   * calls because a job can be over before `run` returns, and many may be waiting.
   */
  private pump(): void {
    if (this.pumping) return;
    this.pumping = true;
    try {
      while (!this.busy) {
        const job = this.jobs.shift();
        if (!job) break;
        if (this.failure) {
          job.reject(this.failure);
        } else {
          this.busy = true;
          job.run();
        }
      }
    } finally {
      this.pumping = false;
    }
  }
}
