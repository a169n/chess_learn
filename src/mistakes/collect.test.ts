import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { ParsedGame } from '@/chess';
import { abortError } from '@/engine/engine';
import { lastUsername } from '@/games';
import { db, mistakeBook, replaceMistakes, type StoredGame } from '@/storage';
import { createCollector, gamesHere } from './collect';
import type { Progress, Request } from './progress';
import { mistake } from './testing';

// Which mistakes there are in a game is tested elsewhere: here every game has one, but the drawn.
vi.mock('./find', () => ({
  mistakesIn: vi.fn(async (game: ParsedGame) => {
    const {
      id: _,
      games,
      clean,
      tries,
      dueAt,
      triedAt,
      madeAt,
      counted,
      away,
      ...puzzle
    } = mistake();
    void [_, games, clean, tries, dueAt, triedAt, madeAt, counted, away];
    const id = `${game.moves.length} ${game.headers.White} ${game.headers.Date}`;
    return game.result === '1/2-1/2' ? [] : [{ ...puzzle, id, ply: 3 }];
  }),
}));

const MOVES = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O';
const game = (id: string, part: Partial<StoredGame> = {}, tags = ''): StoredGame => ({
  ...{ id, white: '', black: '', result: '1-0', source: 'play', createdAt: 1 },
  ...{ pgn: `[White "${id}"]\n${tags}\n${MOVES} 1-0`, meta: { learner: 'white' } },
  ...part,
});

type Pool = Parameters<typeof createCollector>[0]['pool'];
type Analyse = Pool['analyseMany'];
/** Every position is equal, and is answered at once. */
const answer: Analyse = async (fens, _, onProgress, signal) => {
  if (signal?.aborted) throw abortError();
  onProgress?.(fens.length, fens.length);
  return fens.map(() => ({
    ...{ depth: 10, bestmove: 'a1a2', ponder: null },
    lines: [{ depth: 10, multipv: 1, score: { type: 'cp', value: 0 }, pv: [] }],
  })) as unknown as Awaited<ReturnType<Analyse>>;
};
function collector(analyseMany: Analyse = answer) {
  const pool = { analyseMany: vi.fn(analyseMany), terminate: vi.fn() };
  return { pool, ...createCollector({ pool, book: async () => null }) };
}
const HERE: Request = { from: 'here', name: '', count: 10 };
const until = (made: { getState: () => Progress }, at: Progress['at']) =>
  vi.waitFor(() => expect(made.getState().at).toBe(at), { timeout: 5000 });

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, '../games/fixtures', name), 'utf8');

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  replaceMistakes(null);
  await db.clear();
});
afterEach(() => vi.unstubAllGlobals());

describe('the games of this browser', () => {
  test('are looked at once, the newest first; what cannot be used is counted', async () => {
    await db.games.put(game('old', { createdAt: 1 }));
    await db.games.put(game('new', { createdAt: 9 }));
    await db.games.put(game('whose', { meta: undefined }));
    await db.games.put(game('black', { meta: { learner: 'black' }, createdAt: 5 }));
    // Whose errors were looked at says nothing of who played.
    await db.games.put(game('looked at', { meta: { reviewSide: 'b' }, createdAt: 6 }));
    await db.games.put(game('960', {}, '[Variant "Chess960"]\n'));
    await db.games.put(game('short', { pgn: '1. e4 e5 2. Nf3 *' }));
    const { games, leftOut } = await gamesHere();
    expect(games.map(({ stored, side }) => [stored.id, side])).toEqual([
      ['new', 'w'],
      ['black', 'b'],
      ['old', 'w'],
    ]);
    expect(leftOut).toBe(4);

    const made = collector();
    made.start({ ...HERE, count: 2 });
    expect(made.getState().at).toBe('asking');
    await until(made, 'done');
    expect(made.getState()).toMatchObject({ done: 2, of: 2, found: 2, leftOut: 4, hasMore: true });
    expect(mistakeBook().looked).toEqual(['w new', 'b black']);

    made.start(HERE);
    await until(made, 'done');
    expect(made.getState()).toMatchObject({ of: 1, found: 1, hasMore: false });
    made.start(HERE);
    await until(made, 'done');
    expect(made.getState()).toMatchObject({ of: 0, found: 0 });
  });

  test('the same mistake in several games is one puzzle, and is counted once', async () => {
    const tags = '[White "me"]';
    for (const id of ['a', 'b', 'c']) {
      await db.games.put(game(id, { pgn: `${tags}\n\n${MOVES} 1-0`, createdAt: 1 }));
    }
    const made = collector();
    made.start(HERE);
    await until(made, 'done');
    expect(made.getState()).toMatchObject({ of: 3, found: 1 });
    expect(mistakeBook().rows).toHaveLength(1);
  });

  test('stopped: what is done stays, and the rest is offered, also after the page was left', async () => {
    for (const id of ['a', 'b', 'c']) await db.games.put(game(id));
    let calls = 0;
    const made = collector((...args) => {
      calls += 1;
      // The second game never comes to its end.
      if (calls < 2) return answer(...args);
      return new Promise((_, reject) => {
        args[3]?.addEventListener('abort', () => reject(abortError()));
      });
    });
    made.start(HERE);
    await vi.waitFor(() => expect(made.getState()).toMatchObject({ at: 'running', done: 1 }));
    made.stop();
    expect(made.getState()).toMatchObject({ at: 'stopped', found: 1, request: { count: 2 } });
    expect(mistakeBook().rows).toHaveLength(1);

    const later = collector();
    expect(later.getState()).toMatchObject({ at: 'stopped', request: { from: 'here', count: 2 } });
    later.start(later.getState().request!);
    await until(later, 'done');
    expect(mistakeBook().looked).toHaveLength(3);
    expect(collector().getState().at).toBe('idle');
  });

  test('an engine that fails is let go, and another attempt goes on', async () => {
    await db.games.put(game('a'));
    let isBroken = true;
    const made = collector((...args) =>
      isBroken ? Promise.reject(new Error('crashed')) : answer(...args),
    );
    made.start(HERE);
    await until(made, 'failed');
    expect(made.getState()).toMatchObject({ why: 'engine', request: { count: 1 } });
    expect(made.pool.terminate).toHaveBeenCalled();
    isBroken = false;
    made.start(made.getState().request!);
    await until(made, 'done');
    expect(mistakeBook().rows).toHaveLength(1);
  });
});

describe('the games of a site', () => {
  test('are asked for by name, and kept when a puzzle came of them', async () => {
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      asked.push(url);
      return new Response(fixture('lichess-games.ndjson'));
    });
    const made = collector();
    expect(asked).toEqual([]);
    made.start({ from: 'lichess', name: ' @learner ', count: 3 });
    await until(made, 'done');
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain('/learner?');
    expect(lastUsername('lichess')).toBe('learner');
    const { of, found } = made.getState();
    expect(of).toBeGreaterThan(0);
    const kept = await db.games.list();
    expect(kept).toHaveLength(found);
    // Under the day it was played: it is not the last thing the learner did here.
    for (const each of kept) expect(each.createdAt).toBeLessThan(Date.now() - 86_400_000 / 2);
    const ids = mistakeBook().rows.map(({ games }) => games[0][0]);
    expect(kept.map(({ id }) => id).sort()).toEqual([...new Set(ids)].sort());
  });

  test('a name that is not known there is said', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 404 }));
    const made = collector();
    made.start({ from: 'chesscom', name: 'nobody', count: 10 });
    await until(made, 'failed');
    expect(made.getState().why).toBe('no-such-player');
  });

  test('stopped before there is an answer: as if it had not been asked', async () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}));
    const made = collector();
    made.start({ from: 'lichess', name: 'learner', count: 10 });
    made.stop();
    expect(made.getState().at).toBe('idle');
  });
});
