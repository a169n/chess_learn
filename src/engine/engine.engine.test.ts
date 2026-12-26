// Runs the vendored engine itself, in Node: `npm run test:engine`.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { Engine, type AnalysisResult } from './engine';
import { EnginePool } from './pool';
import { createNodeTransport } from './testing';
import type { InfoLine } from './uci';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const RUY_LOPEZ = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const WHITE_MATES_IN_ONE = '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1';
const BLACK_MATES_IN_ONE = 'r6k/8/8/8/8/8/5PPP/6K1 b - - 0 1';
const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
const STALEMATED = '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1';
const NO_KINGS = '8/8/8/8/3R4/8/8/8 w - - 0 1';

const UCI_MOVE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Waits until `done()` is true, for at most ten seconds. */
async function until(done: () => boolean): Promise<void> {
  const deadline = Date.now() + 10_000;
  while (!done()) {
    if (Date.now() > deadline) throw new Error('timed out waiting for the engine');
    await sleep(5);
  }
}

/** The best move `search` answers with, or 'no answer' when it has given none in five seconds. */
function answerOf(search: Promise<AnalysisResult>): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve('no answer'), 5_000);
    search.then((result) => resolve(result.bestmove), reject).finally(() => clearTimeout(timer));
  });
}

describe('the vendored engine', () => {
  let engine: Engine;

  beforeAll(async () => {
    engine = await Engine.create({ transport: createNodeTransport() });
  });

  afterAll(() => {
    engine.terminate();
  });

  test('finds a mate in one', async () => {
    const mate = await engine.analyse(WHITE_MATES_IN_ONE, { depth: 8 });

    expect(mate.bestmove).toBe('a1a8');
    expect(mate.lines[0].score).toEqual({ type: 'mate', value: 1 });
  });

  test('reads a position given as its first field alone as White to move', async () => {
    const mate = await engine.analyse('6k1/5ppp/8/8/8/8/8/R6K', { depth: 8 });

    expect(mate.bestmove).toBe('a1a8');
    expect(mate.lines[0].score).toEqual({ type: 'mate', value: 1 });
  });

  test('scores a mate for Black as negative', async () => {
    const mate = await engine.analyse(BLACK_MATES_IN_ONE, { depth: 8 });

    expect(mate.bestmove).toBe('a8a1');
    expect(mate.lines[0].score).toEqual({ type: 'mate', value: -1 });
  });

  test('gives as many lines as it is asked for, best first', async () => {
    const two = await engine.analyse(START, { depth: 8, multipv: 2 });

    expect(two.lines).toHaveLength(2);
    expect(two.lines.map((line) => line.multipv)).toEqual([1, 2]);
    expect(two.lines.map((line) => line.depth)).toEqual([8, 8]);
    expect(two.depth).toBe(8);
    expect(two.bestmove).toBe(two.lines[0].pv[0]);
    expect(two.lines[1].pv[0]).not.toBe(two.lines[0].pv[0]);
  });

  test('a checkmated side has no best move and no lines', async () => {
    const dead = await engine.analyse(CHECKMATED, { depth: 5 });

    expect(dead.bestmove).toBeNull();
    expect(dead.lines).toEqual([]);
    expect(dead.depth).toBe(0);
  });

  test('a stalemated side has no best move and no lines', async () => {
    const stuck = await engine.analyse(STALEMATED, { depth: 5 });

    expect(stuck.bestmove).toBeNull();
    expect(stuck.lines).toEqual([]);
  });

  test('reports whole sets of lines while it searches, ending with the result', async () => {
    const rounds: InfoLine[][] = [];
    const result = await engine.analyse(START, {
      depth: 10,
      multipv: 3,
      onInfo: (lines) => rounds.push(lines),
    });

    expect(rounds.length).toBeGreaterThanOrEqual(10);
    for (const lines of rounds) {
      // No move stands in two lines at once.
      expect(new Set(lines.map((line) => line.pv[0])).size).toBe(lines.length);
      expect(lines.map((line) => line.multipv)).toEqual(lines.map((_, index) => index + 1));
    }
    expect(rounds.at(-1)).toEqual(result.lines);
    expect(result.lines).toHaveLength(3);
    expect(result.depth).toBe(10);
  });

  test('a search limited by time ends with a move and exact scores', async () => {
    const result = await engine.analyse(RUY_LOPEZ, { movetime: 150 });

    expect(result.bestmove).toMatch(UCI_MOVE);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].bound).toBeUndefined();
    expect(result.depth).toBeGreaterThan(5);
  });

  test('a search aborted from inside onInfo leaves nothing behind for the next one', async () => {
    const controller = new AbortController();
    const long = engine.analyse(RUY_LOPEZ, {
      depth: 60,
      signal: controller.signal,
      onInfo: (lines) => {
        if (lines[0].depth >= 6) controller.abort();
      },
    });
    await expect(long).rejects.toMatchObject({ name: 'AbortError' });

    const next = await engine.analyse(WHITE_MATES_IN_ONE, { depth: 6 });
    expect(next.bestmove).toBe('a1a8');
    expect(next.lines).toHaveLength(1);
    expect(next.lines[0].pv).toEqual(['a1a8']);
    expect(next.lines[0].score).toEqual({ type: 'mate', value: 1 });
  });

  test('a search aborted from outside while it runs leaves nothing behind either', async () => {
    const controller = new AbortController();
    const long = engine.analyse(RUY_LOPEZ, { depth: 60, signal: controller.signal });
    setTimeout(() => controller.abort(), 60);
    await expect(long).rejects.toMatchObject({ name: 'AbortError' });

    const next = await engine.analyse(BLACK_MATES_IN_ONE, { depth: 6 });
    expect(next.bestmove).toBe('a8a1');
    expect(next.lines[0].pv).toEqual(['a8a1']);
  });

  test('twenty searches aborted at different moments never leak into the next one', async () => {
    const answers = [
      { fen: WHITE_MATES_IN_ONE, move: 'a1a8', score: { type: 'mate', value: 1 } },
      { fen: BLACK_MATES_IN_ONE, move: 'a8a1', score: { type: 'mate', value: -1 } },
    ];
    for (let round = 0; round < 20; round++) {
      const controller = new AbortController();
      let reportedAfterAbort = 0;
      const long = engine.analyse(round % 3 === 0 ? START : RUY_LOPEZ, {
        depth: 60,
        multipv: 1 + (round % 3),
        signal: controller.signal,
        onInfo: () => {
          if (controller.signal.aborted) reportedAfterAbort += 1;
        },
      });
      // At once, a moment later, or well into the search.
      if (round % 4 === 0) controller.abort();
      else setTimeout(() => controller.abort(), (round % 4) * 12);
      await expect(long).rejects.toMatchObject({ name: 'AbortError' });

      const { fen, move, score } = answers[round % 2];
      const next = await engine.analyse(fen, { depth: 6 });
      expect(next.bestmove).toBe(move);
      expect(next.lines).toHaveLength(1);
      expect(next.lines[0].pv).toEqual([move]);
      expect(next.lines[0].score).toEqual(score);
      expect(reportedAfterAbort).toBe(0);
    }
  });

  test('searches asked for together each get their own answer', async () => {
    const [white, black, start] = await Promise.all([
      engine.analyse(WHITE_MATES_IN_ONE, { depth: 6 }),
      engine.analyse(BLACK_MATES_IN_ONE, { depth: 6 }),
      engine.analyse(START, { depth: 6 }),
    ]);

    expect(white.bestmove).toBe('a1a8');
    expect(black.bestmove).toBe('a8a1');
    expect(start.fen).toBe(START);
    expect(start.lines[0].score.type).toBe('cp');
  });
});

describe('what waits for a search to end', () => {
  // `Engine` begins what was waiting in answer to the `bestmove` line of the search before.
  // In Node that line comes from inside the engine's own print call, and there the engine
  // cannot take a command. What the command prints at once arrives glued to the line being
  // printed. And the engine still counts itself as searching: it puts a `go` aside for
  // later but carries out a `stop` behind it at once, which then stops nothing, so that
  // the search runs to its full depth and every later search waits for it.

  test('a search aborted as soon as it has been sent, behind an aborted one, is stopped', async () => {
    const first = new AbortController();
    const second = new AbortController();
    const transport = createNodeTransport();
    const engine = await Engine.create({
      transport: {
        ...transport,
        send(command) {
          transport.send(command);
          // The second search has been sent: a moment later its caller gives up.
          if (command === 'go depth 50') setImmediate(() => second.abort());
        },
      },
    });
    try {
      const one = engine.analyse(RUY_LOPEZ, { depth: 60, signal: first.signal });
      // A depth the engine cannot reach: a search that is not stopped does not end.
      const two = engine.analyse(START, { depth: 50, signal: second.signal });
      await sleep(60);
      first.abort();
      await expect(one).rejects.toMatchObject({ name: 'AbortError' });
      await expect(two).rejects.toMatchObject({ name: 'AbortError' });

      expect(await answerOf(engine.analyse(WHITE_MATES_IN_ONE, { depth: 6 }))).toBe('a1a8');
    } finally {
      engine.terminate();
    }
  });

  test('a search aborted as soon as the one before it has answered is stopped', async () => {
    const engine = await Engine.create({ transport: createNodeTransport() });
    try {
      const controller = new AbortController();
      // Limited by time, so that it ends while the engine is running and not at once.
      const first = engine.analyse(START, { movetime: 120 });
      const second = engine.analyse(RUY_LOPEZ, { depth: 60, signal: controller.signal });
      await first;
      // Nothing else has run since the first search's best move was read: the second
      // search has been sent in answer to it, and the engine has not begun it yet.
      controller.abort();
      await expect(second).rejects.toMatchObject({ name: 'AbortError' });

      expect(await answerOf(engine.analyse(BLACK_MATES_IN_ONE, { depth: 6 }))).toBe('a8a1');
    } finally {
      engine.terminate();
    }
  });

  test('a position that is not legal chess is refused with the engine’s reason', async () => {
    const engine = await Engine.create({ transport: createNodeTransport() });
    try {
      const controller = new AbortController();
      const long = engine.analyse(RUY_LOPEZ, { depth: 60, signal: controller.signal });
      const refused = engine.analyse(NO_KINGS, { depth: 5 });
      await sleep(60);
      controller.abort();
      await expect(long).rejects.toMatchObject({ name: 'AbortError' });

      await expect(refused).rejects.toThrow('Incorrect number of kings');
      // That engine is finished, as it is after any position it has refused.
      await expect(engine.analyse(START, { depth: 2 })).rejects.toThrow(
        'Incorrect number of kings',
      );
    } finally {
      engine.terminate();
    }
  });

  test('a new game begins, and the search behind it gets its answer', async () => {
    const engine = await Engine.create({ transport: createNodeTransport() });
    try {
      // Limited by time again: the new game is asked for while the engine is running.
      const search = engine.analyse(START, { movetime: 120 });
      let cleared = false;
      engine.newGame().then(
        () => (cleared = true),
        () => undefined, // The engine was stopped first: the test has failed by then.
      );
      const next = engine.analyse(WHITE_MATES_IN_ONE, { depth: 6 });
      await search;

      expect(await answerOf(next)).toBe('a1a8');
      expect(cleared).toBe(true);
    } finally {
      engine.terminate();
    }
  });
});

describe('a pool of real engines', () => {
  test('gives every position its own answer, in the order of the positions', async () => {
    const pool = new EnginePool(2, () => Engine.create({ transport: createNodeTransport() }));
    const progress: number[] = [];
    const results = await pool.analyseMany(
      [WHITE_MATES_IN_ONE, CHECKMATED, BLACK_MATES_IN_ONE, START, STALEMATED, WHITE_MATES_IN_ONE],
      { depth: 8, multipv: 2 },
      (done) => progress.push(done),
    );
    pool.terminate();

    expect(results.map((result) => result.bestmove)).toEqual([
      'a1a8',
      null,
      'a8a1',
      results[3].lines[0].pv[0],
      null,
      'a1a8',
    ]);
    expect(results[3].bestmove).toMatch(UCI_MOVE);
    expect(results[3].lines).toHaveLength(2);
    expect(results.map((result) => result.fen)).toEqual([
      WHITE_MATES_IN_ONE,
      CHECKMATED,
      BLACK_MATES_IN_ONE,
      START,
      STALEMATED,
      WHITE_MATES_IN_ONE,
    ]);
    expect(progress).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('a position the engine cannot search', () => {
  test('is refused with the engine’s reason, and that engine is finished', async () => {
    const engine = await Engine.create({ transport: createNodeTransport() });

    await expect(engine.analyse(NO_KINGS, { depth: 5 })).rejects.toThrow(
      'Incorrect number of kings',
    );
    // The engine program has exited, so it is not asked anything more.
    await expect(engine.analyse(START, { depth: 2 })).rejects.toThrow('Incorrect number of kings');
  });
});

describe('createNodeTransport', () => {
  test('every transport is an engine of its own', async () => {
    const [first, second] = await Promise.all([
      Engine.create({ transport: createNodeTransport() }),
      Engine.create({ transport: createNodeTransport() }),
    ]);
    const [white, black] = await Promise.all([
      first.analyse(WHITE_MATES_IN_ONE, { depth: 10 }),
      second.analyse(BLACK_MATES_IN_ONE, { depth: 10 }),
    ]);

    expect(white.bestmove).toBe('a1a8');
    expect(black.bestmove).toBe('a8a1');
    first.terminate();
    second.terminate();
  });

  test('leaves fetch, XMLHttpRequest and the process arguments as they were', async () => {
    const fetchBefore = globalThis.fetch;
    const argvBefore = [...process.argv];
    const engine = await Engine.create({ transport: createNodeTransport() });
    engine.terminate();

    expect(typeof fetchBefore).toBe('function');
    expect(globalThis.fetch).toBe(fetchBefore);
    // Node has no XMLHttpRequest, and the engine script must not leave its own behind.
    expect('XMLHttpRequest' in globalThis).toBe(false);
    expect(process.argv).toEqual(argvBefore);
  });

  test('does not run the arguments of the process as engine commands', async () => {
    // The engine script takes the process arguments for commands; `d` prints the board.
    process.argv.push('d');
    try {
      const transport = createNodeTransport();
      const lines: string[] = [];
      transport.onLine((line) => lines.push(line));
      transport.send('isready');
      await until(() => lines.includes('readyok'));

      expect(lines.filter((line) => line.startsWith('Fen:'))).toEqual([]);
      transport.terminate();
    } finally {
      process.argv.pop();
    }
  });

  test('quit stops the engine without ending the process', async () => {
    const transport = createNodeTransport();
    const lines: string[] = [];
    transport.onLine((line) => lines.push(line));
    transport.send('isready');
    await until(() => lines.includes('readyok'));

    transport.send('quit');
    const before = lines.length;
    transport.send('isready');
    await sleep(100);
    expect(lines.length).toBe(before);
  });

  test('terminate ends a running search and the engine takes no more commands', async () => {
    const transport = createNodeTransport();
    const lines: string[] = [];
    transport.onLine((line) => lines.push(line));
    transport.send('isready');
    await until(() => lines.includes('readyok'));

    transport.send(`position fen ${START}`);
    transport.send('go infinite');
    await until(() => lines.some((line) => line.startsWith('info depth 5 ')));
    transport.terminate();
    await until(() => lines.some((line) => line.startsWith('bestmove')));

    const before = lines.length;
    transport.send('isready');
    await sleep(100);
    expect(lines.length).toBe(before);
  });

  test('a command sent while the engine is not printing reaches it before send returns', async () => {
    const transport = createNodeTransport();
    const lines: string[] = [];
    transport.onLine((line) => lines.push(line));
    transport.send('isready');
    await until(() => lines.includes('readyok'));

    // Only what is sent from inside the line listener is held back.
    lines.length = 0;
    transport.send('isready');
    expect(lines).toEqual(['readyok']);
    transport.terminate();
  });

  test('terminate drops the commands that were waiting for the engine to finish printing', async () => {
    const transport = createNodeTransport();
    const lines: string[] = [];
    transport.onLine((line) => {
      lines.push(line);
      if (line === 'readyok') {
        // Sent while the engine is printing: held back until it has finished.
        transport.send(`position fen ${START}`);
        transport.send('go depth 12');
        transport.terminate();
      }
    });
    transport.send('isready');
    await until(() => lines.includes('readyok'));
    await sleep(200);

    // No search was started: the engine has printed nothing since.
    expect(lines.at(-1)).toBe('readyok');
  });

  test('tells onError when a command it had held back makes the engine exit', async () => {
    const transport = createNodeTransport();
    const errors: Error[] = [];
    transport.onError?.((error) => errors.push(error));
    transport.onLine((line) => {
      // Sent while the engine is printing: the engine gets it when it has finished, and
      // by then nobody is waiting for `send` to return or to throw.
      if (line === 'readyok') transport.send(`position fen ${NO_KINGS}`);
    });
    transport.send('isready');
    await until(() => errors.length > 0);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toBeInstanceOf(Error);
    expect(errors[0].message).toContain('exit(1)');
    transport.terminate();
  });
});
