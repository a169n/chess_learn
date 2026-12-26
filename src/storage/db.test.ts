import 'fake-indexeddb/auto';
import { IDBFactory, forceCloseDatabase } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import type { LessonProgress, PuzzleAttempt, StoredGame, StoredReview } from './db';

const DEFAULT_PROFILE = { rating: 800, solved: 0, failed: 0, streak: 0, bestStreak: 0 };
const SOME_TIME = 1_766_750_000_000;

function lesson(lessonId: string, stepIndex = 0): LessonProgress {
  return { lessonId, stepIndex, completed: false, mistakes: 1, updatedAt: SOME_TIME };
}

function attempt(puzzleId: string, solved = true): PuzzleAttempt {
  return { puzzleId, solved, ratingAfter: 812, at: SOME_TIME };
}

function game(id: string, createdAt = SOME_TIME): StoredGame {
  return {
    id,
    pgn: '1. e4 e5 2. Nf3 *',
    white: 'You',
    black: 'Computer (level 3)',
    result: '*',
    source: 'play',
    createdAt,
  };
}

function review(key: string, depth = 14): StoredReview {
  return {
    key,
    depth,
    data: { accuracy: { white: 91.5, black: 78.2 }, labels: ['best', 'blunder'] },
    createdAt: SOME_TIME,
  };
}

/** A page load: the module starts over, and the browser's IndexedDB keeps what it holds. */
async function loadPage() {
  vi.resetModules();
  return import('./db');
}

/** Opens the site's database the way another tab would. Rejects when this page blocks it. */
function openInAnotherTab(version: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('chess-learn', version);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('blocked by a connection that stays open'));
  });
}

type Method = 'get' | 'getAll' | 'put' | 'delete' | 'clear';

/** Makes one kind of request fail at once, until the test ends or the returned function is called. */
function refuse(method: Method): () => void {
  const spy = vi.spyOn(IDBObjectStore.prototype, method).mockImplementation(() => {
    throw new DOMException('Internal error.', 'UnknownError');
  });
  onTestFinished(() => spy.mockRestore());
  return () => spy.mockRestore();
}

/**
 * Makes transactions that save something fail the way a full disk does: the request is
 * taken, and when the transaction gets its turn it is aborted, so that nothing of it is kept.
 * `only` narrows this to some rows. The returned function makes room on the disk again.
 */
function fillDisk(only: (row: { stepIndex?: number }) => boolean = () => true): () => void {
  const put = IDBObjectStore.prototype.put;
  const spy = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
    this: IDBObjectStore,
    ...args
  ) {
    const request = put.apply(this, args);
    if (only(args[0])) request.addEventListener('success', () => this.transaction.abort());
    return request;
  });
  onTestFinished(() => spy.mockRestore());
  return () => spy.mockRestore();
}

/** Makes transactions that remove a row fail in the same way, as long as `stillFailing` says so. */
function failRemovals(stillFailing: () => boolean = () => true): void {
  const remove = IDBObjectStore.prototype.delete;
  const spy = vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(function (
    this: IDBObjectStore,
    ...args
  ) {
    const request = remove.apply(this, args);
    if (stillFailing()) request.addEventListener('success', () => this.transaction.abort());
    return request;
  });
  onTestFinished(() => spy.mockRestore());
}

/** Makes transactions that empty a store fail in the same way, as long as `stillFailing` says so. */
function failClears(stillFailing: () => boolean = () => true): void {
  const clear = IDBObjectStore.prototype.clear;
  const spy = vi.spyOn(IDBObjectStore.prototype, 'clear').mockImplementation(function (
    this: IDBObjectStore,
  ) {
    const request = clear.apply(this);
    if (stillFailing()) request.addEventListener('success', () => this.transaction.abort());
    return request;
  });
  onTestFinished(() => spy.mockRestore());
}

/** For `stillFailing`: the first request fails, which fails the first try, and no later one. */
function once(): () => boolean {
  let requests = 0;
  return () => (requests += 1) === 1;
}

// Ways for a browser to have no usable IndexedDB.
function removeIndexedDB(): void {
  vi.stubGlobal('indexedDB', undefined);
}

function refuseAccessToIndexedDB(): void {
  vi.stubGlobal('indexedDB', undefined); // so that vi.unstubAllGlobals() brings the real one back
  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    get() {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  });
}

function makeOpenThrow(): void {
  vi.stubGlobal('indexedDB', {
    open() {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  });
}

/** Leaves a database that is newer than this code, which then fails to open it. */
async function makeOpenFail(): Promise<void> {
  (await openInAnotherTab(2)).close();
}

beforeEach(() => {
  // An empty browser profile.
  vi.stubGlobal('indexedDB', new IDBFactory());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each<[where: string, setUp: () => void | Promise<void>]>([
  ['in IndexedDB', () => {}],
  ['in memory, when there is no indexedDB', removeIndexedDB],
  ['in memory, when the browser refuses access to indexedDB', refuseAccessToIndexedDB],
  ['in memory, when indexedDB.open throws', makeOpenThrow],
  ['in memory, when the database cannot be opened', makeOpenFail],
])('saved data %s', (_where, setUp) => {
  beforeEach(async () => {
    await setUp();
  });

  test('lessons: get returns what put saved, and nothing for an unknown lesson', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));
    await db.lessons.put(lesson('the-fork', 1));

    expect(await db.lessons.get('the-rook')).toEqual(lesson('the-rook', 3));
    expect(await db.lessons.get('the-fork')).toEqual(lesson('the-fork', 1));
    expect(await db.lessons.get('the-pin')).toBeUndefined();
  });

  test('lessons: put replaces what was saved for the same lesson', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));
    await db.lessons.put({ ...lesson('the-rook', 7), completed: true });

    expect(await db.lessons.get('the-rook')).toEqual({ ...lesson('the-rook', 7), completed: true });
    expect(await db.lessons.all()).toHaveLength(1);
  });

  test('lessons: all returns every lesson, ordered by id', async () => {
    const { db } = await loadPage();
    expect(await db.lessons.all()).toEqual([]);

    await db.lessons.put(lesson('the-rook', 3));
    await db.lessons.put(lesson('castling', 0));
    await db.lessons.put(lesson('the-fork', 1));

    expect(await db.lessons.all()).toEqual([
      lesson('castling', 0),
      lesson('the-fork', 1),
      lesson('the-rook', 3),
    ]);
  });

  test('puzzles: the profile is the default one until one is saved', async () => {
    const { db, DEFAULT_PUZZLE_PROFILE } = await loadPage();
    expect(DEFAULT_PUZZLE_PROFILE).toEqual(DEFAULT_PROFILE);
    expect(await db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
  });

  test('puzzles: changing the profile that was handed out changes nothing else', async () => {
    const { db, DEFAULT_PUZZLE_PROFILE } = await loadPage();
    const profile = await db.puzzles.profile();
    profile.rating += 12;
    profile.solved += 1;

    expect(await db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
    expect(DEFAULT_PUZZLE_PROFILE).toEqual(DEFAULT_PROFILE);
  });

  test('puzzles: the default profile cannot be changed', async () => {
    const { DEFAULT_PUZZLE_PROFILE } = await loadPage();
    expect(() => {
      DEFAULT_PUZZLE_PROFILE.rating = 1500;
    }).toThrow(TypeError);
    expect(DEFAULT_PUZZLE_PROFILE).toEqual(DEFAULT_PROFILE);
  });

  test('puzzles: saveProfile replaces the profile', async () => {
    const { db } = await loadPage();
    await db.puzzles.saveProfile({ rating: 812, solved: 1, failed: 0, streak: 1, bestStreak: 1 });
    await db.puzzles.saveProfile({ rating: 797, solved: 1, failed: 1, streak: 0, bestStreak: 1 });

    expect(await db.puzzles.profile()).toEqual({
      rating: 797,
      solved: 1,
      failed: 1,
      streak: 0,
      bestStreak: 1,
    });
  });

  test('puzzles: attempt returns what putAttempt saved, the latest for each puzzle', async () => {
    const { db } = await loadPage();
    await db.puzzles.putAttempt(attempt('00sHx', false));
    await db.puzzles.putAttempt(attempt('00sJ9', true));
    await db.puzzles.putAttempt(attempt('00sHx', true));

    expect(await db.puzzles.attempt('00sHx')).toEqual(attempt('00sHx', true));
    expect(await db.puzzles.attempt('00sJ9')).toEqual(attempt('00sJ9', true));
    expect(await db.puzzles.attempt('00sJb')).toBeUndefined();
  });

  test('puzzles: attemptedIds holds the id of every attempted puzzle', async () => {
    const { db } = await loadPage();
    expect(await db.puzzles.attemptedIds()).toEqual(new Set());

    await db.puzzles.putAttempt(attempt('00sHx', false));
    await db.puzzles.putAttempt(attempt('00sJ9', true));
    await db.puzzles.putAttempt(attempt('00sJb', true));
    await db.puzzles.putAttempt(attempt('00sHx', true));

    expect(await db.puzzles.attemptedIds()).toEqual(new Set(['00sHx', '00sJ9', '00sJb']));
  });

  test('games: get returns what put saved, and nothing for an unknown game', async () => {
    const { db } = await loadPage();
    const imported: StoredGame = {
      ...game('g2'),
      source: 'lichess',
      meta: { url: 'https://lichess.org/abcdefgh', ratings: [1510, 1498] },
    };
    await db.games.put(game('g1'));
    await db.games.put(imported);

    expect(await db.games.get('g1')).toEqual(game('g1'));
    expect(await db.games.get('g2')).toEqual(imported);
    expect(await db.games.get('g3')).toBeUndefined();
  });

  test('games: list returns every game, newest first', async () => {
    const { db } = await loadPage();
    expect(await db.games.list()).toEqual([]);

    await db.games.put(game('a', 2000));
    await db.games.put(game('b', 1000));
    await db.games.put(game('c', 3000));

    expect(await db.games.list()).toEqual([game('c', 3000), game('a', 2000), game('b', 1000)]);
  });

  test('games: remove deletes that game and no other', async () => {
    const { db } = await loadPage();
    await db.games.put(game('a', 2000));
    await db.games.put(game('b', 1000));

    await db.games.remove('a');
    await db.games.remove('never-saved');

    expect(await db.games.get('a')).toBeUndefined();
    expect(await db.games.list()).toEqual([game('b', 1000)]);
  });

  test('games: a removed game can be saved again', async () => {
    const { db } = await loadPage();
    await db.games.put(game('a', 2000));
    await db.games.remove('a');
    await db.games.put(game('a', 5000));

    expect(await db.games.list()).toEqual([game('a', 5000)]);
  });

  test('reviews: get returns what put saved, the latest for each key', async () => {
    const { db } = await loadPage();
    await db.reviews.put(review('e4e5Nf3:14'));
    await db.reviews.put(review('d4d5:10', 10));
    await db.reviews.put({ ...review('e4e5Nf3:14'), data: { accuracy: null } });

    expect(await db.reviews.get('e4e5Nf3:14')).toEqual({
      ...review('e4e5Nf3:14'),
      data: { accuracy: null },
    });
    expect(await db.reviews.get('d4d5:10')).toEqual(review('d4d5:10', 10));
    expect(await db.reviews.get('c4:14')).toBeUndefined();
  });

  test('clear empties every store', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));
    await db.puzzles.saveProfile({ rating: 812, solved: 1, failed: 0, streak: 1, bestStreak: 1 });
    await db.puzzles.putAttempt(attempt('00sHx'));
    await db.games.put(game('g1'));
    await db.reviews.put(review('e4e5Nf3:14'));

    await db.clear();

    expect(await db.lessons.all()).toEqual([]);
    expect(await db.lessons.get('the-rook')).toBeUndefined();
    expect(await db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
    expect(await db.puzzles.attempt('00sHx')).toBeUndefined();
    expect(await db.puzzles.attemptedIds()).toEqual(new Set());
    expect(await db.games.list()).toEqual([]);
    expect(await db.reviews.get('e4e5Nf3:14')).toBeUndefined();
  });

  test('saving goes on after clear', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));
    await db.clear();
    await db.lessons.put(lesson('the-fork', 1));

    expect(await db.lessons.all()).toEqual([lesson('the-fork', 1)]);
  });

  test('of changes that overlap with clear, the ones asked for after it stay', async () => {
    const { db } = await loadPage();
    await db.games.put(game('g1'));

    await Promise.all([
      db.lessons.put(lesson('the-rook', 3)),
      db.clear(),
      db.lessons.put(lesson('the-fork', 1)),
    ]);

    expect(await db.lessons.all()).toEqual([lesson('the-fork', 1)]);
    expect(await db.games.list()).toEqual([]);
  });

  test('what is saved is a copy: changing the object afterwards changes nothing', async () => {
    const { db } = await loadPage();
    const mine = { ...game('g1'), meta: { tags: ['first'] } };
    await db.games.put(mine);
    mine.result = '1-0';
    mine.meta.tags.push('changed after saving');

    expect(await db.games.get('g1')).toEqual({ ...game('g1'), meta: { tags: ['first'] } });
  });

  test('what is returned is a copy: changing it changes nothing that is saved', async () => {
    const { db } = await loadPage();
    await db.games.put({ ...game('g1'), meta: { tags: ['first'] } });

    const got = await db.games.get('g1');
    got!.result = '1-0';
    (got!.meta!.tags as string[]).push('changed after reading');
    const [listed] = await db.games.list();
    listed.result = '0-1';

    expect(await db.games.get('g1')).toEqual({ ...game('g1'), meta: { tags: ['first'] } });
  });

  test('a value that cannot be stored is refused', async () => {
    const { db } = await loadPage();
    const withFunction = { ...game('g1'), meta: { onOpen: () => {} } };

    await expect(db.games.put(withFunction)).rejects.toThrow();
    expect(await db.games.get('g1')).toBeUndefined();
  });
});

describe('IndexedDB', () => {
  test('everything is still there after the page is loaded again', async () => {
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 3));
    await first.db.puzzles.saveProfile({
      rating: 812,
      solved: 1,
      failed: 0,
      streak: 1,
      bestStreak: 1,
    });
    await first.db.puzzles.putAttempt(attempt('00sHx'));
    await first.db.games.put(game('g1'));
    await first.db.reviews.put(review('e4e5Nf3:14'));

    const { db } = await loadPage();
    expect(await db.lessons.all()).toEqual([lesson('the-rook', 3)]);
    expect(await db.puzzles.profile()).toEqual({
      rating: 812,
      solved: 1,
      failed: 0,
      streak: 1,
      bestStreak: 1,
    });
    expect(await db.puzzles.attempt('00sHx')).toEqual(attempt('00sHx'));
    expect(await db.puzzles.attemptedIds()).toEqual(new Set(['00sHx']));
    expect(await db.games.list()).toEqual([game('g1')]);
    expect(await db.reviews.get('e4e5Nf3:14')).toEqual(review('e4e5Nf3:14'));
  });

  test('a removed game and cleared stores stay gone after the page is loaded again', async () => {
    const first = await loadPage();
    await first.db.games.put(game('a', 2000));
    await first.db.games.put(game('b', 1000));
    await first.db.games.remove('a');

    const second = await loadPage();
    expect(await second.db.games.list()).toEqual([game('b', 1000)]);

    await second.db.lessons.put(lesson('the-rook', 3));
    await second.db.clear();

    const third = await loadPage();
    expect(await third.db.games.list()).toEqual([]);
    expect(await third.db.lessons.all()).toEqual([]);
  });

  test('changes that overlap with clear reach the disk in the order they were asked for', async () => {
    const first = await loadPage();
    await first.db.games.put(game('g1'));

    await Promise.all([
      first.db.lessons.put(lesson('the-rook', 3)),
      first.db.clear(),
      first.db.lessons.put(lesson('the-fork', 1)),
    ]);

    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([lesson('the-fork', 1)]);
    expect(await second.db.games.list()).toEqual([]);
  });

  test('the database is chess-learn, version 1, with one store for each kind of data', async () => {
    const { db } = await loadPage();
    await db.lessons.all();

    expect(await indexedDB.databases()).toEqual([{ name: 'chess-learn', version: 1 }]);
    const connection = await openInAnotherTab(1);
    expect([...connection.objectStoreNames].sort()).toEqual([
      'games',
      'lessons',
      'puzzleAttempts',
      'puzzleProfile',
      'reviews',
    ]);
    connection.close();
  });

  test('nothing is opened while the module loads, and one connection serves the page', async () => {
    const open = vi.spyOn(indexedDB, 'open');
    const { db } = await loadPage();
    expect(open).not.toHaveBeenCalled();

    await Promise.all([db.lessons.put(lesson('the-rook', 3)), db.games.put(game('g1'))]);
    await db.lessons.get('the-rook');
    await db.clear();

    expect(open).toHaveBeenCalledTimes(1);
  });
});

describe('when IndexedDB fails while the page is open', () => {
  test('a write that the disk does not take is kept for the life of the page', async () => {
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 2));
    await first.db.lessons.put(lesson('castling', 4));
    const makeRoom = fillDisk();

    await expect(first.db.lessons.put(lesson('the-rook', 5))).resolves.toBeUndefined();
    await first.db.lessons.put(lesson('the-fork', 1));
    await first.db.puzzles.saveProfile({
      rating: 812,
      solved: 1,
      failed: 0,
      streak: 1,
      bestStreak: 1,
    });

    // This page shows what the learner did, together with what was saved before.
    expect(await first.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 5));
    expect(await first.db.lessons.get('castling')).toEqual(lesson('castling', 4));
    expect(await first.db.lessons.all()).toEqual([
      lesson('castling', 4),
      lesson('the-fork', 1),
      lesson('the-rook', 5),
    ]);
    expect((await first.db.puzzles.profile()).rating).toBe(812);

    // The disk has what it had.
    makeRoom();
    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([lesson('castling', 4), lesson('the-rook', 2)]);
    expect(await second.db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
  });

  test('once the disk takes writes again, they are saved and replace what was kept', async () => {
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 2));
    const makeRoom = fillDisk();
    await first.db.lessons.put(lesson('the-rook', 5));
    makeRoom();

    await first.db.lessons.put(lesson('the-rook', 6));
    expect(await first.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
    expect(await first.db.lessons.all()).toEqual([lesson('the-rook', 6)]);

    const second = await loadPage();
    expect(await second.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
  });

  test('of two writes to one row that overlap, the page shows the later one: refused, then taken', async () => {
    const first = await loadPage();
    fillDisk((row) => row.stepIndex === 5);

    await Promise.all([
      first.db.lessons.put(lesson('the-rook', 5)),
      first.db.lessons.put(lesson('the-rook', 6)),
    ]);

    expect(await first.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
    expect(await first.db.lessons.all()).toEqual([lesson('the-rook', 6)]);
    const second = await loadPage();
    expect(await second.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
  });

  test('of two writes to one row that overlap, the page shows the later one: taken, then refused', async () => {
    const { db } = await loadPage();
    fillDisk((row) => row.stepIndex === 6);

    await Promise.all([
      db.lessons.put(lesson('the-rook', 5)),
      db.lessons.put(lesson('the-rook', 6)),
    ]);

    expect(await db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
  });

  test('a refused write is not tried again once a later write to the row is under way', async () => {
    const first = await loadPage();
    // The disk refuses the row with step 5 once. A second try would be taken, and would then
    // land on top of the later write.
    let refusals = 0;
    fillDisk((row) => row.stepIndex === 5 && (refusals += 1) === 1);

    await Promise.all([
      first.db.lessons.put(lesson('the-rook', 5)),
      first.db.lessons.put(lesson('the-rook', 6)),
    ]);

    expect(await first.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
    const second = await loadPage();
    expect(await second.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 6));
  });

  test('a refused write is not tried again once clear is under way', async () => {
    const first = await loadPage();
    let refusals = 0;
    fillDisk((row) => row.stepIndex === 5 && (refusals += 1) === 1);

    await Promise.all([first.db.lessons.put(lesson('the-rook', 5)), first.db.clear()]);

    expect(await first.db.lessons.all()).toEqual([]);
    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([]);
  });

  test('a refused removal is not tried again once the game is being saved again', async () => {
    const first = await loadPage();
    await first.db.games.put(game('a', 2000));
    failRemovals(once());

    await Promise.all([first.db.games.remove('a'), first.db.games.put(game('a', 5000))]);

    expect(await first.db.games.list()).toEqual([game('a', 5000)]);
    const second = await loadPage();
    expect(await second.db.games.list()).toEqual([game('a', 5000)]);
  });

  test('a game saved again while its removal fails is there', async () => {
    const { db } = await loadPage();
    await db.games.put(game('a', 2000));
    failRemovals();

    await Promise.all([db.games.remove('a'), db.games.put(game('a', 5000))]);

    expect(await db.games.get('a')).toEqual(game('a', 5000));
    expect(await db.games.list()).toEqual([game('a', 5000)]);
  });

  test('a game saved again while it is being removed is there, though the save fails', async () => {
    const { db } = await loadPage();
    await db.games.put(game('a', 2000));
    refuse('put');

    await Promise.all([db.games.remove('a'), db.games.put(game('a', 5000))]);

    expect(await db.games.get('a')).toEqual(game('a', 5000));
    expect(await db.games.list()).toEqual([game('a', 5000)]);
  });

  test('a game removed while it is being saved is gone, though the removal fails', async () => {
    const { db } = await loadPage();
    refuse('delete');

    await Promise.all([db.games.put(game('a', 2000)), db.games.remove('a')]);

    expect(await db.games.get('a')).toBeUndefined();
    expect(await db.games.list()).toEqual([]);
  });

  test('rows with the same key in two stores do not disturb each other', async () => {
    const { db } = await loadPage();
    fillDisk();

    await Promise.all([db.lessons.put(lesson('same-key', 5)), db.games.put(game('same-key'))]);

    expect(await db.lessons.get('same-key')).toEqual(lesson('same-key', 5));
    expect(await db.games.get('same-key')).toEqual(game('same-key'));
  });

  test('a write that is still under way when clear is asked for does not come back', async () => {
    const { db } = await loadPage();
    fillDisk((row) => row.stepIndex === 5);

    await Promise.all([db.lessons.put(lesson('the-rook', 5)), db.clear()]);

    expect(await db.lessons.all()).toEqual([]);
    expect(await db.lessons.get('the-rook')).toBeUndefined();
  });

  test('clear also removes what was kept in memory', async () => {
    const { db } = await loadPage();
    const makeRoom = fillDisk();
    await db.lessons.put(lesson('the-rook', 5));
    await db.games.put(game('g1'));
    makeRoom();

    await db.clear();

    expect(await db.lessons.all()).toEqual([]);
    expect(await db.games.get('g1')).toBeUndefined();
  });

  test('a game saved while clear is under way is there, though clear fails at first', async () => {
    const first = await loadPage();
    await first.db.games.put(game('old', 1000));
    // The second try of clear is taken. It must not land on top of the game that was saved
    // after clear was asked for.
    failClears(once());

    await Promise.all([first.db.clear(), first.db.games.put(game('new', 2000))]);

    expect(await first.db.games.list()).toEqual([game('new', 2000)]);
    const second = await loadPage();
    expect(await second.db.games.list()).toEqual([game('new', 2000)]);
  });

  test('a game saved while clear is under way is there, though clear fails for good', async () => {
    const { db } = await loadPage();
    await db.games.put(game('old', 1000));
    failClears();

    await Promise.all([db.clear(), db.games.put(game('new', 2000))]);

    expect(await db.games.get('new')).toEqual(game('new', 2000));
    expect(await db.games.list()).toEqual([game('new', 2000)]);
  });

  test('a game saved while clear is under way is there, though the save fails', async () => {
    const { db } = await loadPage();
    await db.games.put(game('old', 1000));
    refuse('put');

    await Promise.all([db.clear(), db.games.put(game('new', 2000))]);

    expect(await db.games.get('new')).toEqual(game('new', 2000));
    expect(await db.games.list()).toEqual([game('new', 2000)]);
  });

  test.each<[when: string, stillFailing: () => () => boolean]>([
    ['at first', once],
    ['for good', () => () => true],
  ])(
    'what is read while clear is under way is what clear leaves, though clear fails %s',
    async (_when, stillFailing) => {
      const { db } = await loadPage();
      await db.games.put(game('old', 1000));
      failClears(stillFailing());

      const [, got, listed] = await Promise.all([db.clear(), db.games.get('old'), db.games.list()]);

      expect(got).toBeUndefined();
      expect(listed).toEqual([]);
    },
  );

  test('what was kept in memory is a copy, like what is on disk', async () => {
    const { db } = await loadPage();
    fillDisk();
    const mine = { ...game('g1'), meta: { tags: ['first'] } };
    await db.games.put(mine);
    mine.meta.tags.push('changed after saving');
    const got = await db.games.get('g1');
    got!.result = '1-0';

    expect(await db.games.get('g1')).toEqual({ ...game('g1'), meta: { tags: ['first'] } });
  });

  test('a game whose removal fails is gone for the life of the page', async () => {
    const { db } = await loadPage();
    await db.games.put(game('a', 2000));
    await db.games.put(game('b', 1000));
    refuse('delete');

    await expect(db.games.remove('a')).resolves.toBeUndefined();

    expect(await db.games.get('a')).toBeUndefined();
    expect(await db.games.list()).toEqual([game('b', 1000)]);
  });

  test('when clear fails, the page still starts from nothing', async () => {
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 3));
    await first.db.puzzles.putAttempt(attempt('00sHx'));
    await first.db.games.put(game('g1'));
    const repair = refuse('clear');

    await expect(first.db.clear()).resolves.toBeUndefined();
    repair();

    expect(await first.db.lessons.all()).toEqual([]);
    expect(await first.db.lessons.get('the-rook')).toBeUndefined();
    expect(await first.db.puzzles.attemptedIds()).toEqual(new Set());
    expect(await first.db.games.list()).toEqual([]);

    // What the learner does next is kept apart from the old rows that are still on disk.
    await first.db.lessons.put(lesson('the-fork', 1));
    await first.db.games.remove('g1');
    expect(await first.db.lessons.all()).toEqual([lesson('the-fork', 1)]);
    expect(await first.db.games.list()).toEqual([]);

    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([lesson('the-rook', 3)]);
  });

  test('a failed clear leaves every store on disk as it was', async () => {
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 3));
    await first.db.puzzles.saveProfile({
      rating: 812,
      solved: 1,
      failed: 0,
      streak: 1,
      bestStreak: 1,
    });
    await first.db.puzzles.putAttempt(attempt('00sHx'));
    await first.db.games.put(game('g1'));
    await first.db.reviews.put(review('e4e5Nf3:14'));
    // Every second store fails to clear: each try empties one store before it fails.
    const clear = IDBObjectStore.prototype.clear;
    let calls = 0;
    const spy = vi.spyOn(IDBObjectStore.prototype, 'clear').mockImplementation(function (
      this: IDBObjectStore,
    ) {
      calls += 1;
      if (calls % 2 === 0) throw new DOMException('Internal error.', 'UnknownError');
      return clear.apply(this);
    });
    onTestFinished(() => spy.mockRestore());

    await first.db.clear();
    spy.mockRestore();

    expect(calls).toBeGreaterThanOrEqual(2);
    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([lesson('the-rook', 3)]);
    expect((await second.db.puzzles.profile()).rating).toBe(812);
    expect(await second.db.puzzles.attemptedIds()).toEqual(new Set(['00sHx']));
    expect(await second.db.games.list()).toEqual([game('g1')]);
    expect(await second.db.reviews.get('e4e5Nf3:14')).toEqual(review('e4e5Nf3:14'));
  });

  test('a read that fails gives nothing and does not throw', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));
    await db.puzzles.saveProfile({ rating: 812, solved: 1, failed: 0, streak: 1, bestStreak: 1 });
    refuse('get');
    refuse('getAll');

    expect(await db.lessons.get('the-rook')).toBeUndefined();
    expect(await db.lessons.all()).toEqual([]);
    expect(await db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
    expect(await db.puzzles.attemptedIds()).toEqual(new Set());
    expect(await db.games.list()).toEqual([]);
  });

  test('a connection that the browser has dropped is opened again', async () => {
    const open = vi.spyOn(indexedDB, 'open');
    const first = await loadPage();
    await first.db.lessons.put(lesson('the-rook', 3));
    const connection = (open.mock.results[0].value as IDBOpenDBRequest).result;
    // The type of forceCloseDatabase asks for the class where it means a connection.
    forceCloseDatabase(connection as never);

    await first.db.lessons.put(lesson('the-fork', 1));
    expect(await first.db.lessons.get('the-rook')).toEqual(lesson('the-rook', 3));

    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([lesson('the-fork', 1), lesson('the-rook', 3)]);
  });

  test('a newer build of the site in another tab is not blocked from upgrading the database', async () => {
    const { db } = await loadPage();
    await db.lessons.put(lesson('the-rook', 3));

    const newer = await openInAnotherTab(2);
    newer.close();

    // This page can no longer read the database: it carries on from memory.
    await expect(db.lessons.put(lesson('the-fork', 1))).resolves.toBeUndefined();
    expect(await db.lessons.get('the-fork')).toEqual(lesson('the-fork', 1));
    await db.games.put(game('g1'));
    expect(await db.games.list()).toEqual([game('g1')]);
  });
});
