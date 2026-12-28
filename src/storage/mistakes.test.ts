import { beforeEach, describe, expect, test, vi } from 'vitest';
import { mistake } from '@/mistakes/testing';
import { exportBackup, importBackup } from './backup';
import { db } from './db';
import {
  afterTry,
  areMistakesKept,
  isLearnt,
  isWaiting,
  mistakeBook,
  mistakesFrom,
  noteGame,
  noteTry,
  putAway,
  replaceMistakes,
  toStoredMistakes,
  withGame,
  type FoundMistake,
  type MistakeBook,
} from './mistakes';
import { daysUntil } from './openings';

const KEY = 'cl.mistakes.v1';
const DAY = 86_400_000;
/** An afternoon, by the learner's clock. */
const NOW = new Date(2026, 11, 27, 15).getTime();
const GAME = { id: 'lichess:abc', side: 'w' as const, at: 5 };

function found(id: string, ply = 7): FoundMistake {
  const { ask, fen, moves, rest, right, near, played, reply, goal } = mistake();
  return { id, ask, fen, moves, rest, right, near, played, reply, goal, ply };
}
const book = (part: Partial<MistakeBook> = {}): MistakeBook => ({
  ...{ rows: [], looked: [], gone: {} },
  ...part,
});

beforeEach(async () => {
  vi.restoreAllMocks();
  localStorage.clear();
  replaceMistakes(null);
  await db.clear();
});

describe('when a mistake comes back', () => {
  test('after 3 days, after 10, and then it is learnt', () => {
    let row = mistake();
    let now = NOW;
    const waits: number[] = [];
    for (let time = 0; time < 2; time += 1) {
      row = afterTry(row, true, now);
      waits.push(daysUntil(row.dueAt!, now));
      expect(isWaiting(row, now)).toBe(false);
      // From the morning of that day on.
      now = row.dueAt! + DAY / 4;
      expect(isWaiting(row, now)).toBe(true);
    }
    expect(waits).toEqual([3, 10]);
    row = afterTry(row, true, now);
    expect(row).toMatchObject({ clean: 3, tries: 3, dueAt: null });
    expect(isLearnt(row)).toBe(true);
    expect(isWaiting(row, now + 1000 * DAY)).toBe(false);
  });

  test('tomorrow and from the start after a mistake or a hint', () => {
    const row = afterTry(mistake({ clean: 2, dueAt: NOW - DAY }), false, NOW);
    expect(row.clean).toBe(0);
    expect(daysUntil(row.dueAt!, NOW)).toBe(1);
  });

  test('before its day it is practice', () => {
    const row = mistake({ clean: 1, dueAt: NOW + 2 * DAY });
    expect(afterTry(row, true, NOW)).toMatchObject({ clean: 1, dueAt: row.dueAt, triedAt: NOW });
    const failed = mistake({ clean: 0, tries: 1, dueAt: NOW + DAY });
    expect(afterTry(failed, true, NOW)).toMatchObject({ clean: 0, dueAt: failed.dueAt });
  });
});

describe('a game that was looked at', () => {
  test('gives new rows, and is noted with its side', () => {
    const next = withGame(book(), GAME, [found('one', 7), found('two', 9)], NOW);
    expect(next.looked).toEqual(['w lichess:abc']);
    expect(next.rows).toMatchObject([
      { id: 'one', games: [['lichess:abc', 7]], tries: 0, dueAt: null, madeAt: 5 },
      { id: 'two', games: [['lichess:abc', 9]] },
    ]);
    expect(next.rows[0]).not.toHaveProperty('ply');
  });

  test('without a mistake it is noted as well, once', () => {
    const once = withGame(book(), GAME, [], NOW);
    expect(withGame(once, GAME, [], NOW).looked).toEqual(['w lichess:abc']);
  });

  test('the same mistake again: what was learnt comes back today, and does not count twice', () => {
    const learnt = mistake({ id: 'one', clean: 3, tries: 3, counted: true, games: [['old', 3]] });
    const next = withGame(book({ rows: [learnt] }), GAME, [found('one')], NOW).rows[0];
    expect(next).toMatchObject({ clean: 0, counted: true, madeAt: 5 });
    expect(next.games).toEqual([
      ['lichess:abc', 7],
      ['old', 3],
    ]);
    expect(isWaiting(next, NOW)).toBe(true);
    // The same game once more is no news.
    const again = withGame(
      book({ rows: [{ ...learnt, games: next.games }] }),
      GAME,
      [found('one')],
      NOW,
    );
    expect(again.rows[0].clean).toBe(3);
  });

  test('the learner has one side in it: what was found for the other one goes', () => {
    let next = withGame(book(), GAME, [found('white 1'), found('white 2')], NOW);
    next = { ...next, rows: [next.rows[0], afterTry(next.rows[1], true, NOW)] };
    next = withGame(next, { ...GAME, side: 'b' }, [found('black')], NOW);
    expect(next.rows.map(({ id }) => id)).toEqual(['white 2', 'black']);
    expect(next.looked).toEqual(['b lichess:abc']);
  });

  test('what was put away stays away', () => {
    const away = mistake({ id: 'one', away: true });
    expect(withGame(book({ rows: [away] }), GAME, [found('one')], NOW).rows[0].away).toBe(true);
    const gone = book({ gone: { one: 'away' } });
    expect(withGame(gone, GAME, [found('one')], NOW).rows).toEqual([]);
  });

  test('a full book: what was never tried goes before what is on its way, and what is new stays', () => {
    const rows = Array.from({ length: 300 }, (_, i) =>
      mistake({ id: `${i}`, madeAt: 100 + i, ...(i < 5 && { tries: 2, clean: 2, dueAt: NOW }) }),
    );
    // The game is older than all the others. It was asked for now, and is not looked at again.
    const next = withGame(book({ rows }), GAME, [found('new')], NOW);
    const ids = next.rows.map(({ id }) => id);
    expect(ids).toHaveLength(300);
    expect(ids).toContain('new');
    expect(ids).toContain('0');
    expect(ids).not.toContain('5');
  });

  test('at most 300 rows: what is learnt goes first, then what is away, then the oldest', () => {
    const rows = Array.from({ length: 299 }, (_, i) => mistake({ id: `${i}`, madeAt: 100 + i }));
    rows.push(mistake({ id: 'learnt', clean: 3, counted: true, madeAt: 999 }));
    let next = withGame(book({ rows }), GAME, [found('new 1')], NOW);
    expect(next.rows).toHaveLength(300);
    expect(next.gone).toEqual({ learnt: 'counted' });
    next = withGame(
      { ...next, rows: next.rows.map((row) => (row.id === '7' ? { ...row, away: true } : row)) },
      { ...GAME, id: 'b', at: 9999 },
      [found('new 2')],
      NOW,
    );
    expect(next.gone).toEqual({ learnt: 'counted', 7: 'away' });
    // When it is found once more it has counted already.
    next = withGame(next, { ...GAME, id: 'c', at: 9999 }, [found('learnt')], NOW);
    expect(next.rows.find(({ id }) => id === 'learnt')).toMatchObject({ counted: true, clean: 0 });
    expect(next.gone).toEqual({ 7: 'away' });
    expect(next.rows).toHaveLength(300);
  });
});

describe('what is saved', () => {
  test('is there again, and a try is noted; it counts once', () => {
    noteGame(GAME, [found('one')], NOW);
    expect(noteTry('one', true, NOW)).toMatchObject({ counts: true, row: { clean: 1 } });
    expect(noteTry('one', true, NOW + 4 * DAY)).toMatchObject({ counts: false, row: { clean: 2 } });
    const saved = JSON.parse(localStorage.getItem(KEY)!);
    expect(saved.rows[0]).toMatchObject({ id: 'one', moves: 'g8h8 a1a7', rest: '' });
    expect(mistakesFrom(saved)).toEqual(mistakeBook());
    expect(noteTry('unknown', true, NOW)).toBeNull();
  });

  test('a mistake does not count, and the first clean time after it does', () => {
    noteGame(GAME, [found('one')], NOW);
    expect(noteTry('one', false, NOW)?.counts).toBe(false);
    expect(noteTry('one', true, NOW + DAY)?.counts).toBe(true);
  });

  test('can be put away and brought back', () => {
    noteGame(GAME, [found('one')], NOW);
    putAway('one', true);
    expect(isWaiting(mistakeBook().rows[0], NOW)).toBe(false);
    putAway('one', false);
    expect(isWaiting(mistakeBook().rows[0], NOW)).toBe(true);
  });

  test('a row takes little room', () => {
    noteGame(GAME, [found('6k1/n4ppp/8/8/8/8/5PPP/R5K1 b - -')], NOW);
    expect(localStorage.getItem(KEY)!.length).toBeLessThan(500);
  });

  test('without storage it lives as long as the page', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
    noteGame(GAME, [found('one')], NOW);
    expect(mistakeBook().rows).toHaveLength(1);
    expect(areMistakesKept()).toBe(false);
    noteTry('one', true, NOW);
    expect(mistakeBook().rows[0].clean).toBe(1);
    vi.unstubAllGlobals();
    replaceMistakes(null);
    expect(areMistakesKept()).toBe(true);
  });

  test.each([
    ['nothing', null],
    ['no JSON', '{'],
    ['a list', '[]'],
    ['another shape', '{"rows":7}'],
  ])('%s gives an empty book', (_, text) => {
    if (text !== null) localStorage.setItem(KEY, text);
    expect(mistakeBook()).toEqual({ rows: [], looked: [], gone: {} });
  });

  test('a damaged row is left out and the others stay', () => {
    const { rows } = toStoredMistakes(book({ rows: [mistake({ id: 'a' }), mistake({ id: 'b' })] }));
    const damaged = { ...rows[0], moves: 'e2e4' };
    localStorage.setItem(KEY, JSON.stringify({ rows: [damaged, rows[1]] }));
    expect(mistakeBook().rows.map(({ id }) => id)).toEqual(['b']);
  });
});

describe('the backup', () => {
  test('holds the mistakes and brings them back', async () => {
    noteGame(GAME, [found('one')], NOW);
    noteTry('one', true, NOW);
    const before = mistakeBook();
    const file = JSON.parse(JSON.stringify(await exportBackup()));
    replaceMistakes(null);
    expect(await importBackup(file)).toEqual({ ok: true });
    expect(mistakeBook()).toEqual(before);
  });

  test('an older file has none, and there are none after it', async () => {
    const older = JSON.parse(JSON.stringify(await exportBackup()));
    expect(older).not.toHaveProperty('mistakes');
    noteGame(GAME, [found('one')], NOW);
    expect(await importBackup(older)).toEqual({ ok: true });
    expect(mistakeBook().rows).toEqual([]);
  });

  test('a file with a damaged row changes nothing', async () => {
    noteGame(GAME, [found('one')], NOW);
    const file = JSON.parse(JSON.stringify(await exportBackup()));
    file.mistakes.rows[0].goal = { kind: 'win', piece: 'x' };
    expect(await importBackup(file)).toEqual({ ok: false, error: 'invalid' });
    expect(mistakeBook().rows).toHaveLength(1);
  });
});
