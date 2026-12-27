import { describe, expect, test } from 'vitest';
import { botMove, BOT_LEVELS, hintMove, pickMove, type BotLevel } from './bot';
import { Engine } from './engine';
import { answerSearches, createFakeTransport } from './testing';
import type { InfoLine, Score } from './uci';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

/** A generator of numbers from 0 to 1 that gives the same ones every time (mulberry32). */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gives the numbers in turn, and fails the test when more are asked for. */
function numbers(...values: number[]): () => number {
  return () => {
    const next = values.shift();
    if (next === undefined) throw new Error('one random number too many');
    return next;
  };
}

function line(move: string, score: Score | number, multipv = 1): InfoLine {
  return {
    depth: 5,
    multipv,
    score: typeof score === 'number' ? { type: 'cp', value: score } : score,
    pv: [move, 'a7a6'],
  };
}

function level(changes: Partial<BotLevel> = {}): BotLevel {
  return {
    level: 1,
    approxRating: 400,
    depth: 4,
    multipv: 12,
    temperature: 10,
    randomMove: 0,
    mateBlindness: 0,
    ...changes,
  };
}

/** How often each move is picked in 1,000 tries. */
function count(pick: () => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (let i = 0; i < 1000; i++) {
    const move = pick();
    counts[move] = (counts[move] ?? 0) + 1;
  }
  return counts;
}

describe('BOT_LEVELS', () => {
  test('are the eight levels of the brief', () => {
    expect(BOT_LEVELS).toEqual([
      {
        level: 1,
        approxRating: 400,
        depth: 4,
        multipv: 12,
        temperature: 30,
        randomMove: 0.25,
        mateBlindness: 0.5,
      },
      {
        level: 2,
        approxRating: 600,
        depth: 5,
        multipv: 10,
        temperature: 20,
        randomMove: 0.15,
        mateBlindness: 0.25,
      },
      {
        level: 3,
        approxRating: 800,
        depth: 6,
        multipv: 8,
        temperature: 12,
        randomMove: 0.08,
        mateBlindness: 0,
      },
      {
        level: 4,
        approxRating: 1000,
        depth: 7,
        multipv: 6,
        temperature: 8,
        randomMove: 0.04,
        mateBlindness: 0,
      },
      {
        level: 5,
        approxRating: 1300,
        depth: 8,
        multipv: 5,
        temperature: 5,
        randomMove: 0.02,
        mateBlindness: 0,
      },
      {
        level: 6,
        approxRating: 1700,
        movetime: 400,
        multipv: 1,
        temperature: 0,
        randomMove: 0,
        mateBlindness: 0,
        uciElo: 1700,
      },
      {
        level: 7,
        approxRating: 2100,
        movetime: 600,
        multipv: 1,
        temperature: 0,
        randomMove: 0,
        mateBlindness: 0,
        uciElo: 2100,
      },
      {
        level: 8,
        approxRating: 3000,
        depth: 18,
        movetime: 2000,
        multipv: 1,
        temperature: 0,
        randomMove: 0,
        mateBlindness: 0,
      },
    ]);
  });
});

describe('pickMove', () => {
  const legal = ['e2e4', 'd2d4', 'a2a3', 'h2h4'];

  test('plays any legal move, each as often as the others, when it moves at random', () => {
    const rng = seeded(1);
    const counts = count(() =>
      pickMove([line('e2e4', 50)], legal, level({ randomMove: 1, temperature: 0 }), rng),
    );

    expect(Object.keys(counts).sort()).toEqual([...legal].sort());
    for (const move of legal) {
      expect(counts[move]).toBeGreaterThan(200);
      expect(counts[move]).toBeLessThan(300);
    }
  });

  test('moves at random as often as the level says', () => {
    const rng = seeded(2);
    const counts = count(() =>
      pickMove([line('e2e4', 50)], ['e2e4', 'a2a3'], level({ randomMove: 0.25 }), rng),
    );

    // A quarter of the moves are random, and half of those are a2a3.
    expect(counts.a2a3).toBeGreaterThan(95);
    expect(counts.a2a3).toBeLessThan(155);
  });

  test('plays the best move at temperature 0', () => {
    const lines = [line('e2e4', 50, 1), line('d2d4', 45, 2), line('a2a3', -10, 3)];
    const rng = seeded(3);

    expect(count(() => pickMove(lines, legal, level({ temperature: 0 }), rng))).toEqual({
      e2e4: 1000,
    });
  });

  test('plays the only line there is', () => {
    const rng = seeded(4);
    expect(
      count(() => pickMove([line('d2d4', -300)], legal, level({ temperature: 30 }), rng)),
    ).toEqual({ d2d4: 1000 });
  });

  test('plays better moves more often', () => {
    const lines = [line('e2e4', 60, 1), line('d2d4', 0, 2), line('a2a3', -200, 3)];
    const rng = seeded(5);
    const counts = count(() => pickMove(lines, legal, level({ temperature: 12 }), rng));

    expect(counts.e2e4).toBeGreaterThan(counts.d2d4);
    expect(counts.d2d4).toBeGreaterThan(counts.a2a3);
    expect(counts.a2a3).toBeGreaterThan(0);
    expect(counts.h2h4).toBeUndefined();
  });

  test('weighs a move by exp(-(best - win) / temperature)', () => {
    // 0.0 is 50% and +2.0 is 67.6%: at temperature 10 the weights are 1 and exp(-1.76).
    const lines = [line('e2e4', 200, 1), line('d2d4', 0, 2)];
    const rng = seeded(6);
    const counts = count(() => pickMove(lines, legal, level({ temperature: 10 }), rng));

    const expected = 1000 / (1 + Math.exp(-(67.62 - 50) / 10));
    expect(Math.abs(counts.e2e4 - expected)).toBeLessThan(40);
  });

  test('overlooks a mate in one as often as the level is blind to it', () => {
    const lines = [line('e2e4', { type: 'mate', value: 1 }, 1), line('d2d4', 100, 2)];
    const blind = level({ mateBlindness: 0.5, temperature: 0 });

    // The first number is for the random move, the second for the blindness.
    expect(pickMove(lines, legal, blind, numbers(0.9, 0.49))).toBe('d2d4');
    expect(pickMove(lines, legal, blind, numbers(0.9, 0.5))).toBe('e2e4');
  });

  test('overlooks every mating line at once', () => {
    const lines = [
      line('e2e4', { type: 'mate', value: 1 }, 1),
      line('d2d4', { type: 'mate', value: 3 }, 2),
      line('a2a3', 100, 3),
    ];
    const blind = level({ mateBlindness: 1, temperature: 30 });
    const rng = seeded(7);

    expect(count(() => pickMove(lines, legal, blind, rng))).toEqual({ a2a3: 1000 });
  });

  test('gives mate when there is nothing else to play', () => {
    const lines = [line('e2e4', { type: 'mate', value: 1 })];
    expect(pickMove(lines, legal, level({ mateBlindness: 1 }), seeded(8))).toBe('e2e4');
  });

  test('sees a mate that takes longer, and one that threatens itself', () => {
    const blind = level({ mateBlindness: 1, temperature: 0 });
    const inTwo = [line('e2e4', { type: 'mate', value: 2 }, 1), line('d2d4', 100, 2)];
    const against = [line('e2e4', -900, 1), line('d2d4', { type: 'mate', value: -1 }, 2)];

    expect(pickMove(inTwo, legal, blind, seeded(9))).toBe('e2e4');
    expect(pickMove(against, legal, blind, seeded(9))).toBe('e2e4');
  });

  test('never plays a move that is not legal', () => {
    const lines = [line('e7e5', 500, 1), line('d2d4', 0, 2)];
    expect(pickMove(lines, legal, level({ temperature: 0 }), seeded(10))).toBe('d2d4');
    expect(legal).toContain(pickMove([line('e7e5', 500)], legal, level(), seeded(10)));
    expect(legal).toContain(pickMove([], legal, level(), seeded(10)));
  });
});

/** An engine whose searches print the lines given, and the commands it was sent. */
async function fakeEngine(...printed: string[]) {
  const transport = createFakeTransport(answerSearches(() => printed));
  const engine = await Engine.create({ transport });
  transport.sent.length = 0;
  return { engine, sent: transport.sent };
}

describe('botMove', () => {
  const never = () => 0.999;

  test('searches as the level says and picks among the lines', async () => {
    const { engine, sent } = await fakeEngine(
      'info depth 6 multipv 1 score cp 40 pv e2e4 e7e5',
      'info depth 6 multipv 2 score cp 30 pv d2d4 d7d5',
      'bestmove e2e4',
    );

    expect(await botMove(engine, START, ['e2e4', 'd2d4'], BOT_LEVELS[2], () => 0.09)).toBe('e2e4');
    expect(await botMove(engine, START, ['e2e4', 'd2d4'], BOT_LEVELS[2], never)).toBe('d2d4');
    expect(sent.slice(0, 4)).toEqual([
      'setoption name UCI_LimitStrength value false',
      'setoption name MultiPV value 8',
      `position fen ${START}`,
      'go depth 6',
    ]);
  });

  test('takes the side of Black when Black is to move', async () => {
    // The engine scores for the side to move: e7e5 is good for Black, f7f6 is bad.
    const { engine } = await fakeEngine(
      'info depth 8 multipv 1 score cp 30 pv e7e5 g1f3',
      'info depth 8 multipv 2 score cp -700 pv f7f6 d2d4',
      'bestmove e7e5',
    );
    const rng = seeded(11);
    const moves: string[] = [];
    for (let i = 0; i < 50; i++) {
      moves.push(
        await botMove(
          engine,
          AFTER_E4,
          ['e7e5', 'f7f6'],
          { ...BOT_LEVELS[4], randomMove: 0 },
          rng,
        ),
      );
    }

    expect(new Set(moves)).toEqual(new Set(['e7e5']));
  });

  test("levels 6 and 7 play the engine's own move at a limited strength", async () => {
    const { engine, sent } = await fakeEngine(
      'info depth 9 multipv 1 score cp 40 pv e2e4 e7e5',
      'bestmove g1f3',
    );

    expect(await botMove(engine, START, ['e2e4', 'g1f3'], BOT_LEVELS[5])).toBe('g1f3');
    expect(await botMove(engine, START, ['e2e4', 'g1f3'], BOT_LEVELS[6])).toBe('g1f3');
    expect(sent).toEqual([
      'setoption name UCI_LimitStrength value true',
      'setoption name UCI_Elo value 1700',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go movetime 400',
      'setoption name UCI_LimitStrength value true',
      'setoption name UCI_Elo value 2100',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go movetime 600',
    ]);
  });

  test('level 8 plays at full strength, for two seconds at most', async () => {
    const { engine, sent } = await fakeEngine(
      'info depth 18 multipv 1 score cp 40 pv e2e4 e7e5',
      'bestmove e2e4',
    );

    expect(await botMove(engine, START, ['e2e4', 'g1f3'], BOT_LEVELS[7])).toBe('e2e4');
    expect(sent).toEqual([
      'setoption name UCI_LimitStrength value false',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 18 movetime 2000',
    ]);
  });

  test('stops when it is told to', async () => {
    const { engine } = await fakeEngine();
    const controller = new AbortController();
    const move = botMove(engine, START, ['e2e4'], BOT_LEVELS[7], Math.random, controller.signal);
    controller.abort();

    await expect(move).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('hintMove', () => {
  test('is the best move at full strength, also after a weakened search', async () => {
    const { engine, sent } = await fakeEngine(
      'info depth 12 multipv 1 score cp 40 pv e2e4 e7e5',
      'bestmove e2e4',
    );
    await botMove(engine, START, ['e2e4'], BOT_LEVELS[5]);
    sent.length = 0;

    expect(await hintMove(engine, START)).toBe('e2e4');
    expect(sent).toEqual([
      'setoption name UCI_LimitStrength value false',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 12',
    ]);
  });
});
