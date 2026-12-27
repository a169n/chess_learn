// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { parseGame } from '@/chess';
import {
  chesscomFile,
  fetchChesscomGames,
  findChesscomGame,
  parseChesscomArchives,
  parseChesscomMonth,
} from './chesscom';
import { fetchLichessGame, fetchLichessGames, parseLichessGames } from './lichess';
import { clockText } from './shared';

// Answers of both sites as they were on 2026-12-27, a few games of each. The names of the
// players are changed; everything else is as the sites wrote it.
const recorded = (name: string) =>
  readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8');
const LICHESS = recorded('lichess-games.ndjson');
const DECEMBER = recorded('chesscom-2026-12.json');
const NOVEMBER = recorded('chesscom-2026-11.json');

const MONTHS = 'https://api.chess.com/pub/player/learner/games';

describe('parseLichessGames', () => {
  const games = parseLichessGames(LICHESS, 'learner');

  test('gives the games of chess that have moves, newest first', () => {
    // Of the eight, one is Chess960 and one has no move.
    expect(games.map((game) => game.id)).toEqual([
      'lichess:lkJHPrYa',
      'lichess:oUm3Wf44',
      'lichess:Zc4deC1n',
      'lichess:lZmYVpIl',
      'lichess:lNYjP0NR',
      'lichess:W8Ctfe6b',
    ]);
    expect(games.every((game, i) => i === 0 || game.playedAt <= games[i - 1].playedAt)).toBe(true);
  });

  const byId = (id: string) => games.find((game) => game.id === `lichess:${id}`)!;

  test('reads players, result, date and time control', () => {
    expect(byId('lkJHPrYa')).toMatchObject({
      source: 'lichess',
      white: 'Player1',
      black: 'Learner',
      whiteRating: 1737,
      blackRating: 1830,
      learner: 'b',
      result: '0-1',
      playedAt: 1798216571490,
      timeControl: { kind: 'clock', initial: 600, increment: 0 },
    });
    expect(byId('W8Ctfe6b').result).toBe('1/2-1/2');
    expect(byId('Zc4deC1n').timeControl).toEqual({ kind: 'daily', days: 14 });
  });

  test('takes the names of players without an account from the PGN', () => {
    expect(byId('lZmYVpIl')).toMatchObject({ black: 'lichess AI level 3', learner: 'w' });
    expect(byId('lZmYVpIl').blackRating).toBeUndefined();
    expect(byId('lNYjP0NR').white).toBe('Anonymous');
  });

  test('every game can be played through, also one that starts from a position', () => {
    for (const game of games) expect(parseGame(game.pgn)?.moves.length, game.id).toBeGreaterThan(0);
    expect(parseGame(byId('oUm3Wf44').pgn)?.startFen).toMatch(/^2r2rk1/);
  });

  test('skips lines it cannot read', () => {
    expect(parseLichessGames('', 'learner')).toEqual([]);
    expect(parseLichessGames('<!DOCTYPE html>\n{"id":1}\nnull\n{"id":"x"', 'learner')).toEqual([]);
    expect(parseLichessGames(`{"broken\r\n${LICHESS}`, 'learner')).toHaveLength(6);
  });
});

describe('Chess.com', () => {
  test('parseChesscomArchives: the months of its own API, in their order', () => {
    expect(parseChesscomArchives({ archives: [`${MONTHS}/2026/11`, `${MONTHS}/2026/12`] })).toEqual(
      [`${MONTHS}/2026/11`, `${MONTHS}/2026/12`],
    );
    expect(parseChesscomArchives({ archives: [] })).toEqual([]);
    // Nothing else is ever asked, whatever the answer says.
    expect(
      parseChesscomArchives({ archives: ['https://example.com/2026/12', 7, `${MONTHS}/2026/12`] }),
    ).toEqual([`${MONTHS}/2026/12`]);
    expect(parseChesscomArchives(null)).toEqual([]);
    expect(parseChesscomArchives({ code: 0 })).toEqual([]);
  });

  test('parseChesscomMonth: the games of chess of a month, newest first', () => {
    const games = parseChesscomMonth(JSON.parse(NOVEMBER), 'LEARNER');
    expect(games.map((game) => game.playedAt)).toEqual([
      1794695679000, 1794448319000, 1794242268000, 1794146151000, 1793729902000,
    ]);
    expect(games[0]).toMatchObject({
      source: 'chesscom',
      white: 'Learner',
      learner: 'w',
      result: '1-0',
      timeControl: { kind: 'daily', days: 3 },
    });
    expect(games[0].id).toMatch(/^chesscom:[0-9a-f-]{36}$/);
    expect(games[1]).toMatchObject({
      result: '0-1',
      timeControl: { kind: 'clock', initial: 60, increment: 1 },
    });
    expect(games[2]).toMatchObject({
      black: 'Learner',
      learner: 'b',
      timeControl: { kind: 'clock', initial: 600, increment: 0 },
    });
    expect(games[4].result).toBe('1/2-1/2');
    for (const game of games) expect(parseGame(game.pgn)?.moves.length).toBeGreaterThan(0);
  });

  test('leaves out Chess960 and what it cannot read', () => {
    expect(parseChesscomMonth(JSON.parse(DECEMBER), 'learner')).toHaveLength(2);
    expect(parseChesscomMonth({ games: [null, {}, { rules: 'chess' }] }, 'learner')).toEqual([]);
    expect(parseChesscomMonth('nonsense', 'learner')).toEqual([]);
  });
});

test('clockText', () => {
  expect(clockText({ kind: 'clock', initial: 600, increment: 0 })).toBe('10+0');
  expect(clockText({ kind: 'clock', initial: 180, increment: 2 })).toBe('3+2');
  expect(clockText({ kind: 'clock', initial: 90, increment: 1 })).toBe('1.5+1');
  expect(clockText({ kind: 'clock', initial: 30, increment: 0 })).toBe('½+0');
  expect(clockText({ kind: 'clock', initial: 15, increment: 0 })).toBe('¼+0');
});

describe('asking the sites', () => {
  /** What the sites answer, by address. Anything else fails, as a site that is blocked does. */
  let answers: Record<string, { status?: number; body?: string }>;
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    init?.signal?.throwIfAborted();
    const answer = answers[url];
    if (!answer) throw new TypeError('Failed to fetch');
    return new Response(answer.body ?? '', { status: answer.status ?? 200 });
  });
  const asked = () => fetchMock.mock.calls.map(([url]) => url);

  beforeEach(() => {
    answers = {};
    fetchMock.mockClear();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const archives = (...months: string[]) => ({
    body: JSON.stringify({ archives: months.map((month) => `${MONTHS}/2026/${month}`) }),
  });

  const LICHESS_URL =
    'https://lichess.org/api/games/user/Learner?max=20&opening=true&pgnInJson=true';

  test('Lichess: one request, for games with their PGN', async () => {
    answers[LICHESS_URL] = { body: LICHESS };
    const { games, older, others } = await fetchLichessGames(' @Learner ');
    expect(games).toHaveLength(6);
    expect(others).toBe(1); // The game of Chess960; the one without a move is not counted.
    expect(older).toBeNull(); // Fewer than twenty: there are no others.
    expect(asked()).toEqual([LICHESS_URL]);
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({ Accept: 'application/x-ndjson' });
  });

  test('Lichess: a player without games', async () => {
    answers[LICHESS_URL] = {};
    expect(await fetchLichessGames('Learner')).toEqual({ games: [], older: null, others: 0 });
  });

  test.each([
    [404, 'no-such-player'],
    [429, 'too-many-requests'],
    [403, 'unreachable'],
    [500, 'unreachable'],
  ])('both: status %i is told as %s', async (status, reason) => {
    answers[LICHESS_URL] = { status, body: '{"error":"Not found"}' };
    answers[`${MONTHS}/archives`] = { status, body: '{"code":0}' };
    await expect(fetchLichessGames('Learner')).rejects.toMatchObject({ reason });
    await expect(fetchChesscomGames('Learner')).rejects.toMatchObject({ reason });
  });

  test('both: a site that cannot be reached', async () => {
    await expect(fetchLichessGames('Learner')).rejects.toMatchObject({ reason: 'unreachable' });
    await expect(fetchChesscomGames('Learner')).rejects.toMatchObject({ reason: 'unreachable' });
  });

  test('both: a site that does not answer is given up after a while', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const games = expect(fetchLichessGames('Learner')).rejects.toMatchObject({
      reason: 'unreachable',
    });
    await vi.advanceTimersByTimeAsync(30_000);
    await games;
  });

  test.each(['', '   ', 'two words', 'a/b', '../admin', 'имя'])(
    'both: %j cannot be a player, so nobody is asked',
    async (name) => {
      await expect(fetchLichessGames(name)).rejects.toMatchObject({ reason: 'no-such-player' });
      await expect(fetchChesscomGames(name)).rejects.toMatchObject({ reason: 'no-such-player' });
      expect(asked()).toEqual([]);
    },
  );

  test('both: cancelling is not an error of the site', async () => {
    const signal = AbortSignal.abort();
    await expect(fetchLichessGames('Learner', { signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    await expect(fetchChesscomGames('Learner', { signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });

  test('Chess.com: the latest month, and the one before when it has fewer than ten games', async () => {
    answers[`${MONTHS}/archives`] = archives('10', '11', '12');
    answers[`${MONTHS}/2026/12`] = { body: DECEMBER };
    answers[`${MONTHS}/2026/11`] = { body: NOVEMBER };
    const { games, older, others } = await fetchChesscomGames('Learner');
    expect(asked()).toEqual([`${MONTHS}/archives`, `${MONTHS}/2026/12`, `${MONTHS}/2026/11`]);
    expect(games).toHaveLength(7);
    expect(others).toBe(1); // Chess960, in December.
    expect(games[0].playedAt).toBe(1798213895000);
    expect(games.at(-1)?.playedAt).toBe(1793729902000);

    // The month before those, when it is asked for; then there are no more.
    answers[`${MONTHS}/2026/10`] = { body: DECEMBER };
    expect(await older!()).toMatchObject({ games: [{}, {}], older: null });
    expect(asked().at(-1)).toBe(`${MONTHS}/2026/10`);
  });

  test('Chess.com: ten games are enough, and all of the month are given', async () => {
    const { games: some } = JSON.parse(NOVEMBER) as { games: object[] };
    const month = (count: number) =>
      JSON.stringify({ games: Array.from({ length: count }, (_, i) => some[i % some.length]) });
    answers[`${MONTHS}/archives`] = archives('11', '12');
    answers[`${MONTHS}/2026/12`] = { body: month(10) };
    expect((await fetchChesscomGames('Learner')).games).toHaveLength(10);
    answers[`${MONTHS}/2026/12`] = { body: month(25) };
    expect((await fetchChesscomGames('Learner')).games).toHaveLength(25);
    expect(asked()).not.toContain(`${MONTHS}/2026/11`);
  });

  test('Chess.com: months without a game of standard chess are passed over', async () => {
    answers[`${MONTHS}/archives`] = archives('08', '09', '10', '11', '12');
    for (const month of ['12', '11', '10']) answers[`${MONTHS}/2026/${month}`] = { body: '{}' };
    answers[`${MONTHS}/2026/09`] = { body: DECEMBER };
    const { games, older } = await fetchChesscomGames('Learner');
    expect(games).toHaveLength(2);
    expect(older).not.toBeNull();
  });

  test('Chess.com: what the latest month gave is kept when the one before fails', async () => {
    answers[`${MONTHS}/archives`] = archives('11', '12');
    answers[`${MONTHS}/2026/12`] = { body: DECEMBER };
    answers[`${MONTHS}/2026/11`] = { status: 429 };
    const { games, older } = await fetchChesscomGames('Learner');
    expect(games).toHaveLength(2);
    // And the one that failed can be asked for again.
    await expect(older!()).rejects.toMatchObject({ reason: 'too-many-requests' });
    answers[`${MONTHS}/2026/11`] = { body: NOVEMBER };
    expect((await older!()).games).toHaveLength(5);
  });

  describe('Chess.com: the game of a link', () => {
    beforeEach(() => {
      answers[`${MONTHS}/archives`] = archives('07', '08', '09', '10', '11', '12');
      for (const month of ['07', '08', '09', '10', '12']) {
        answers[`${MONTHS}/2026/${month}`] = { body: '{"games":[]}' };
      }
      answers[`${MONTHS}/2026/11`] = { body: NOVEMBER };
    });

    test.each(['186857487618', 'd51c1cc1-dc5b-11f1-b989-31c0c501000f'])(
      'is found by its number and by its id: %s',
      async (id) => {
        const search = await findChesscomGame('@Learner', id);
        expect(search).toMatchObject({
          game: { id: 'chesscom:d51c1cc1-dc5b-11f1-b989-31c0c501000f', learner: 'b' },
          looked: 2,
        });
        expect(asked()).toHaveLength(3); // Not a month more than it takes.
      },
    );

    test('a game that is not there is looked for in three months, then further back', async () => {
      const search = await findChesscomGame('Learner', '123456789');
      expect(search).toMatchObject({ game: null, looked: 3 });
      expect(asked()).toHaveLength(4);
      expect(await search.older!()).toEqual({ game: null, looked: 6, older: null });
    });

    test('a game of Chess960 is told apart', async () => {
      const { games } = JSON.parse(DECEMBER) as { games: { rules: string; url: string }[] };
      const id = games
        .find((game) => game.rules !== 'chess')!
        .url.split('/')
        .at(-1)!;
      answers[`${MONTHS}/2026/12`] = { body: DECEMBER };
      await expect(findChesscomGame('Learner', id)).rejects.toMatchObject({ reason: 'variant' });
    });
  });

  test('chesscomFile: the address of a month as one file', () => {
    expect(chesscomFile('Erik', new Date(2026, 1, 3))).toBe(
      'https://api.chess.com/pub/player/erik/games/2026/02/pgn',
    );
  });

  test('Lichess: a full page has older games behind it', async () => {
    const line = (i: number) => LICHESS.split('\n')[0].replace('1798216571490', String(5000 + i));
    answers[LICHESS_URL] = { body: Array.from({ length: 20 }, (_, i) => line(i)).join('\n') };
    answers[`${LICHESS_URL}&until=4999`] = { body: LICHESS };
    const { older } = await fetchLichessGames('Learner');
    expect((await older!()).games).toHaveLength(6);
  });

  describe('Lichess: the game of a link', () => {
    const url = 'https://lichess.org/game/export/lkJHPrYa?opening=true&pgnInJson=true';
    const [game] = LICHESS.split('\n');

    test('is asked for directly', async () => {
      answers[url] = { body: game };
      expect(await fetchLichessGame('lkJHPrYa', 'learner')).toMatchObject({
        id: 'lichess:lkJHPrYa',
        learner: 'b',
      });
      expect((await fetchLichessGame('lkJHPrYa', '')).learner).toBeNull();
      expect(fetchMock.mock.calls[0][1]?.headers).toEqual({ Accept: 'application/json' });
    });

    test.each([
      [{ status: 404 }, 'no-such-game'],
      [{ body: game.replace('"standard"', '"atomic"') }, 'variant'],
      [{ body: game.replace(/"moves":"[^"]*"/, '"moves":""') }, 'no-such-game'],
      [{ body: '<!DOCTYPE html>' }, 'unreachable'],
    ])('what goes wrong is told apart (%#)', async (answer, reason) => {
      answers[url] = answer;
      await expect(fetchLichessGame('lkJHPrYa', '')).rejects.toMatchObject({ reason });
    });
  });

  test('a browser without a connection says so', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    await expect(fetchChesscomGames('Learner')).rejects.toMatchObject({ reason: 'offline' });
  });

  test('Chess.com: a player without games, and an answer that is no data', async () => {
    answers[`${MONTHS}/archives`] = { body: '{"archives":[]}' };
    expect(await fetchChesscomGames('Learner')).toEqual({ games: [], older: null, others: 0 });
    answers[`${MONTHS}/archives`] = { body: '<!DOCTYPE html>' };
    await expect(fetchChesscomGames('Learner')).rejects.toMatchObject({ reason: 'unreachable' });
  });
});
