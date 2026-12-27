// What the learner has done: lesson progress, puzzle results, games and cached reviews.
// It is kept in IndexedDB. Where IndexedDB is missing, blocked or failing, the same functions
// work from memory: nothing here throws because of storage, and what the learner does stays
// in view until the page is closed.
import { openDB, type IDBPDatabase } from 'idb';

export interface LessonProgress {
  lessonId: string;
  stepIndex: number;
  completed: boolean;
  mistakes: number;
  updatedAt: number;
  /** The places of the steps that were skipped and not solved. Not there when there are none. */
  skippedSteps?: number[];
  /** The learner has skipped the lesson. It goes with the next thing that is done in it. */
  skipped?: true;
}

export interface PuzzleProfile {
  rating: number;
  solved: number;
  failed: number;
  streak: number;
  bestStreak: number;
}

export interface PuzzleAttempt {
  puzzleId: string;
  solved: boolean;
  ratingAfter: number;
  at: number;
}

export interface StoredGame {
  id: string;
  pgn: string;
  white: string;
  black: string;
  result: string;
  source: 'play' | 'pgn' | 'lichess' | 'chesscom';
  createdAt: number;
  meta?: Record<string, unknown>;
}

export interface StoredReview {
  key: string;
  depth: number;
  data: unknown;
  createdAt: number;
}

export const DEFAULT_PUZZLE_PROFILE: PuzzleProfile = Object.freeze({
  rating: 800,
  solved: 0,
  failed: 0,
  streak: 0,
  bestStreak: 0,
});

const DB_NAME = 'chess-learn';
const DB_VERSION = 1;

/** A row of each object store. */
interface Rows {
  lessons: LessonProgress;
  puzzleProfile: PuzzleProfile;
  puzzleAttempts: PuzzleAttempt;
  games: StoredGame;
  reviews: StoredReview;
}

type StoreName = keyof Rows;

const PROFILE_KEY = 'profile';

/** The key a row is stored under. The key is given with the row, not read from it by the store. */
const KEY_OF: { [S in StoreName]: (row: Rows[S]) => string } = {
  lessons: (row) => row.lessonId,
  puzzleProfile: () => PROFILE_KEY, // the only row of its store
  puzzleAttempts: (row) => row.puzzleId,
  games: (row) => row.id,
  reviews: (row) => row.key,
};

const STORE_NAMES = Object.keys(KEY_OF) as StoreName[];

// --- The connection ---

// The database is opened on first use and not when this module loads, so that importing it
// is safe anywhere, also where there is no browser.
let opening: Promise<IDBPDatabase | null> | undefined;

/** The open database, or null where IndexedDB cannot be used. */
function open(): Promise<IDBPDatabase | null> {
  return (opening ??= connect());
}

async function connect(): Promise<IDBPDatabase | null> {
  try {
    const database: IDBPDatabase = await openDB(DB_NAME, DB_VERSION, {
      upgrade(upgrading) {
        // Version 1 is the first one: there is nothing older to carry over.
        for (const name of STORE_NAMES) upgrading.createObjectStore(name);
      },
      blocking() {
        // Another tab wants to upgrade or delete the database and waits for this connection.
        // Let go of it. The next operation opens a new one, which fails when the database
        // has become newer than this code; from then on this page works from memory.
        database.close();
      },
    });
    return database;
  } catch {
    // There is no IndexedDB, the browser refuses to open the database (a private window,
    // blocked site data), or the database is newer than this code.
    return null;
  }
}

const FAILED = Symbol('failed');

/**
 * Runs `work` on the database and resolves with its result, or with FAILED when IndexedDB
 * cannot do it. A failure can mean that the browser has dropped the connection, which
 * happens to tabs left in the background, and then every later operation would fail too.
 * So a failed operation is tried once more on a new connection, unless `isStillWanted` says
 * no: a change that a later one has overtaken must not land on top of it.
 */
async function tryOnDisk<T>(
  work: (database: IDBPDatabase) => Promise<T>,
  isStillWanted: () => boolean = () => true,
): Promise<T | typeof FAILED> {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const connection = open();
    const database = await connection;
    if (!database) break;
    try {
      return await work(database);
    } catch {
      // Several operations can fail on the same connection: only the first replaces it.
      if (opening === connection) opening = undefined;
      database.close();
      if (!isStillWanted()) break;
    }
  }
  return FAILED;
}

/** Settles when no replacement of everything that is saved is under way: see `replaceAll`. */
let replacing: Promise<void> = Promise.resolve();

/**
 * Runs `work` as `tryOnDisk` does, once no replacement is under way. Every read and every
 * change to one row goes this way, and so finds what a replacement has left.
 */
async function onDisk<T>(
  work: (database: IDBPDatabase) => Promise<T>,
  isStillWanted?: () => boolean,
): Promise<T | typeof FAILED> {
  await replacing;
  return tryOnDisk(work, isStillWanted);
}

// --- Rows that are not on disk ---

type RowsByKey = Record<StoreName, Map<string, unknown>>;

function noRows(): RowsByKey {
  return {
    lessons: new Map(),
    puzzleProfile: new Map(),
    puzzleAttempts: new Map(),
    games: new Map(),
    reviews: new Map(),
  };
}

const REMOVED = Symbol('removed');

/**
 * What IndexedDB did not take: the rows it failed to save, and REMOVED for the rows it
 * failed to remove. They stand in front of what is on disk until the page is closed.
 * Without a usable IndexedDB, every row is here.
 */
let unsaved = noRows();

// --- Reading and writing rows ---
//
// Rows are copied on their way in and out, as IndexedDB does it, so a caller can never
// change what is saved by changing an object it holds.

async function read<S extends StoreName>(store: S, key: string): Promise<Rows[S] | undefined> {
  const saved = await onDisk<unknown>((database) => database.get(store, key));
  let row = saved === FAILED ? undefined : saved;
  if (unsaved[store].has(key)) {
    const newer = unsaved[store].get(key);
    row = newer === REMOVED ? undefined : structuredClone(newer);
  }
  // Only `write` and `replaceAll` fill a store, so its rows have the type of that store.
  return row as Rows[S] | undefined;
}

/** Every row of a store, ordered by key. */
async function readAll<S extends StoreName>(store: S): Promise<Rows[S][]> {
  // As in `read`: what comes out of a store has the type of that store's rows.
  const saved = await onDisk<Rows[S][]>((database) => database.getAll(store));
  const rows = new Map<string, Rows[S]>();
  if (saved !== FAILED) {
    for (const row of saved) rows.set(KEY_OF[store](row), row);
  }
  for (const [key, newer] of unsaved[store]) {
    if (newer === REMOVED) rows.delete(key);
    else rows.set(key, structuredClone(newer) as Rows[S]);
  }
  return [...rows].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, row]) => row);
}

// Changes to one row can overlap and end in any order, some on disk and some not. They are
// numbered as they are asked for, and the last one asked for decides what the page shows.
let changes = 0;
const lastChangeTo = new Map<string, number>();

/** Notes a change to a row, and returns the question: is it still the last one asked for? */
function beginChange(store: StoreName, key: string): () => boolean {
  const row = `${store}/${key}`;
  const mine = (changes += 1);
  lastChangeTo.set(row, mine);
  return () => lastChangeTo.get(row) === mine;
}

async function write<S extends StoreName>(store: S, row: Rows[S]): Promise<void> {
  const key = KEY_OF[store](row);
  // The copy is made first: a row that cannot be stored is refused at once.
  const copy = structuredClone(row);
  const isLastChange = beginChange(store, key);
  const saved = await onDisk((database) => database.put(store, copy, key), isLastChange);
  if (!isLastChange()) return;
  if (saved === FAILED) unsaved[store].set(key, copy);
  else unsaved[store].delete(key);
}

async function erase(store: StoreName, key: string): Promise<void> {
  const isLastChange = beginChange(store, key);
  const erased = await onDisk((database) => database.delete(store, key), isLastChange);
  if (!isLastChange()) return;
  if (erased === FAILED) unsaved[store].set(key, REMOVED);
  else unsaved[store].delete(key);
}

/**
 * Replaces everything that is saved with `next`, in one transaction: either all of it
 * reaches the disk, or the disk stays as it was.
 *
 * Nothing overlaps with a replacement. Changes to single rows that are still under way lose
 * to it, and what is asked for after it waits until it has ended (see `onDisk`). So a second
 * try of the replacement cannot land on top of a later change, and a later change that the
 * disk does not take cannot be dropped with the rows that the replacement drops.
 */
function replaceAll(next: RowsByKey): Promise<void> {
  // Changes to single rows that are still under way were asked for earlier: they lose.
  lastChangeTo.clear();
  // A replacement that is still under way ends first. The step through `replacing` is taken
  // also when there is none: a change asked for just before this replacement takes the
  // same step in `onDisk`, and so stays ahead of it on its way to the disk.
  const replaced = replacing.then(async () => {
    const taken = await tryOnDisk(async (database) => {
      const transaction = database.transaction(STORE_NAMES, 'readwrite');
      const requests: Promise<unknown>[] = [transaction.done];
      try {
        for (const name of STORE_NAMES) {
          const store = transaction.objectStore(name);
          requests.push(store.clear());
          for (const [key, row] of next[name]) requests.push(store.put(row, key));
        }
      } catch (error) {
        // A request was refused outright. Nothing of a half-made replacement may be saved.
        transaction.abort();
        requests.push(Promise.reject(error));
      }
      await Promise.all(requests);
    });
    if (taken === FAILED) {
      // The disk still holds the old rows, and they must not come back into view:
      // IndexedDB is left alone for the rest of the page's life.
      opening = Promise.resolve(null);
      unsaved = next;
    } else {
      unsaved = noRows();
    }
  });
  // Whatever waits behind this replacement goes on once it has ended, however it ended.
  replacing = replaced.catch(() => {});
  return replaced;
}

function byKey<S extends StoreName>(store: S, rows: Rows[S][]): Map<string, unknown> {
  return new Map(rows.map((row) => [KEY_OF[store](row), structuredClone(row)]));
}

// --- The public interface ---

export const db: {
  lessons: {
    get(id: string): Promise<LessonProgress | undefined>;
    all(): Promise<LessonProgress[]>;
    put(progress: LessonProgress): Promise<void>;
  };
  puzzles: {
    profile(): Promise<PuzzleProfile>;
    saveProfile(profile: PuzzleProfile): Promise<void>;
    attempt(id: string): Promise<PuzzleAttempt | undefined>;
    putAttempt(attempt: PuzzleAttempt): Promise<void>;
    attemptedIds(): Promise<Set<string>>;
  };
  games: {
    get(id: string): Promise<StoredGame | undefined>;
    /** Newest first. */
    list(): Promise<StoredGame[]>;
    put(game: StoredGame): Promise<void>;
    remove(id: string): Promise<void>;
  };
  reviews: {
    get(key: string): Promise<StoredReview | undefined>;
    put(review: StoredReview): Promise<void>;
  };
  /**
   * Removes everything that is saved here. Settings are kept elsewhere. What is asked for
   * while this is under way is done after it.
   */
  clear(): Promise<void>;
} = {
  lessons: {
    get: (id) => read('lessons', id),
    all: () => readAll('lessons'),
    put: (progress) => write('lessons', progress),
  },
  puzzles: {
    profile: async () =>
      (await read('puzzleProfile', PROFILE_KEY)) ?? { ...DEFAULT_PUZZLE_PROFILE },
    saveProfile: (profile) => write('puzzleProfile', profile),
    attempt: (id) => read('puzzleAttempts', id),
    putAttempt: (attempt) => write('puzzleAttempts', attempt),
    attemptedIds: async () =>
      new Set((await readAll('puzzleAttempts')).map((attempt) => attempt.puzzleId)),
  },
  games: {
    get: (id) => read('games', id),
    list: async () => (await readAll('games')).sort((a, b) => b.createdAt - a.createdAt),
    put: (game) => write('games', game),
    remove: (id) => erase('games', id),
  },
  reviews: {
    get: (key) => read('reviews', key),
    put: (review) => write('reviews', review),
  },
  clear: () => replaceAll(noRows()),
};

// --- For backups (see backup.ts) ---

/** Everything that is saved, except the review cache: reviews can be worked out again. */
export interface SavedData {
  lessons: LessonProgress[];
  puzzleProfile: PuzzleProfile;
  puzzleAttempts: PuzzleAttempt[];
  games: StoredGame[];
}

export async function readSavedData(): Promise<SavedData> {
  const [lessons, puzzleProfile, puzzleAttempts, games] = await Promise.all([
    readAll('lessons'),
    db.puzzles.profile(),
    readAll('puzzleAttempts'),
    readAll('games'),
  ]);
  return { lessons, puzzleProfile, puzzleAttempts, games };
}

/**
 * Replaces everything that is saved with `data`. The review cache is emptied with the rest.
 * On disk this happens in one step: a failure halfway leaves the old data there untouched.
 */
export async function replaceSavedData(data: SavedData): Promise<void> {
  await replaceAll({
    ...noRows(),
    lessons: byKey('lessons', data.lessons),
    puzzleProfile: byKey('puzzleProfile', [data.puzzleProfile]),
    puzzleAttempts: byKey('puzzleAttempts', data.puzzleAttempts),
    games: byKey('games', data.games),
  });
}
