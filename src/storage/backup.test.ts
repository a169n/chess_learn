import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';

const DEFAULT_SETTINGS = {
  boardTheme: 'wood',
  pieceSet: 'carved',
  showCoordinates: true,
  showLegalMoves: true,
  animation: 'normal',
  sound: true,
  volume: 0.6,
  notation: 'figurine',
  autoQueen: false,
  reviewDepth: 'standard',
  hideBetter: false,
  analysisLines: 1,
  rulesSkipped: false,
  asksSure: false,
} as const;

const DEFAULT_PROFILE = { rating: 800, solved: 0, failed: 0, streak: 0, bestStreak: 0 };

/** The last millisecond a date can hold, counted from 1970: 13 September 275760. */
const LATEST_DATE = 8_640_000_000_000_000;

// What a learner has saved after a while. The lists are in the order of their keys, which is
// the order a backup has them in.
const SETTINGS = {
  boardTheme: 'blue',
  pieceSet: 'classic',
  showCoordinates: false,
  showLegalMoves: true,
  animation: 'fast',
  sound: false,
  volume: 0.25,
  notation: 'russian',
  autoQueen: true,
  reviewDepth: 'deep',
  hideBetter: true,
  analysisLines: 2,
  rulesSkipped: true,
  asksSure: true,
} as const;

const LESSONS = [
  {
    lessonId: 'the-fork',
    stepIndex: 2,
    completed: false,
    mistakes: 1,
    updatedAt: 1_766_750_000_000,
  },
  {
    lessonId: 'the-rook',
    stepIndex: 8,
    completed: true,
    mistakes: 0,
    updatedAt: 1_766_740_000_000,
  },
];

const PROFILE = { rating: 846, solved: 7, failed: 3, streak: 2, bestStreak: 4 };

const ATTEMPTS = [
  { puzzleId: '00sHx', solved: true, ratingAfter: 812, at: 1_766_741_000_000 },
  { puzzleId: '00sJ9', solved: false, ratingAfter: 797, at: 1_766_742_000_000 },
];

const OLDER_GAME = {
  id: 'g1',
  pgn: '1. e4 e5 2. Qh5 Ke7 3. Qxe5# 1-0',
  white: 'You',
  black: 'Computer (level 1)',
  result: '1-0',
  source: 'play',
  createdAt: 1_766_700_000_000,
} as const;

const NEWER_GAME = {
  id: 'g2',
  pgn: '1. d4 d5 1/2-1/2',
  white: 'anna',
  black: 'boris',
  result: '1/2-1/2',
  source: 'lichess',
  createdAt: 1_766_800_000_000,
  meta: { url: 'https://lichess.org/abcdefgh', ratings: [1510, 1498] },
} as const;

const REVIEW = {
  key: 'e4e5Qh5:14',
  depth: 14,
  data: { accuracy: 91.5 },
  createdAt: 1_766_700_500_000,
};

/** A backup file as `JSON.parse` returns it, free for a test to damage. */
function backupFile() {
  return structuredClone({
    app: 'chess-learn',
    version: 1,
    exportedAt: 1_766_760_000_000,
    settings: { ...SETTINGS, look: 2 },
    lessons: LESSONS,
    puzzleProfile: PROFILE,
    puzzleAttempts: ATTEMPTS,
    games: [OLDER_GAME, NEWER_GAME],
  }) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- tests damage it in every way
}

type Page = Awaited<ReturnType<typeof loadPage>>;

/** A page load: the modules start over, and the browser keeps what it has stored. */
async function loadPage() {
  vi.resetModules();
  const [backup, database, settings] = await Promise.all([
    import('./backup'),
    import('./db'),
    import('./settings'),
  ]);
  return { ...backup, ...database, ...settings };
}

async function saveEverything({ db, updateSettings }: Page): Promise<void> {
  updateSettings(SETTINGS);
  for (const lesson of LESSONS) await db.lessons.put(lesson);
  await db.puzzles.saveProfile(PROFILE);
  for (const attempt of ATTEMPTS) await db.puzzles.putAttempt(attempt);
  await db.games.put(OLDER_GAME);
  await db.games.put(NEWER_GAME);
  await db.reviews.put(REVIEW);
}

async function expectEverythingSaved({ db, getSettings }: Page): Promise<void> {
  expect(getSettings()).toEqual(SETTINGS);
  expect(await db.lessons.all()).toEqual(LESSONS);
  expect(await db.puzzles.profile()).toEqual(PROFILE);
  expect(await db.puzzles.attempt('00sHx')).toEqual(ATTEMPTS[0]);
  expect(await db.puzzles.attempt('00sJ9')).toEqual(ATTEMPTS[1]);
  expect(await db.puzzles.attemptedIds()).toEqual(new Set(['00sHx', '00sJ9']));
  expect(await db.games.list()).toEqual([NEWER_GAME, OLDER_GAME]);
}

// What was on this browser before a backup is imported into it.
const EARLIER_LESSON = {
  lessonId: 'castling',
  stepIndex: 4,
  completed: false,
  mistakes: 2,
  updatedAt: 1_766_600_000_000,
};
const EARLIER_PROFILE = { rating: 1012, solved: 40, failed: 21, streak: 0, bestStreak: 9 };
const EARLIER_ATTEMPT = {
  puzzleId: '0zzzz',
  solved: true,
  ratingAfter: 1012,
  at: 1_766_600_000_000,
};
const EARLIER_GAME = { ...OLDER_GAME, id: 'earlier', createdAt: 1_766_600_000_000 };

async function saveEarlierData({ db, updateSettings }: Page): Promise<void> {
  updateSettings({ boardTheme: 'brown', volume: 1 });
  await db.lessons.put(EARLIER_LESSON);
  await db.puzzles.saveProfile(EARLIER_PROFILE);
  await db.puzzles.putAttempt(EARLIER_ATTEMPT);
  await db.games.put(EARLIER_GAME);
  await db.reviews.put(REVIEW);
}

async function expectEarlierDataUntouched({ db, getSettings }: Page): Promise<void> {
  expect(getSettings()).toEqual({ ...DEFAULT_SETTINGS, boardTheme: 'brown', volume: 1 });
  expect(await db.lessons.all()).toEqual([EARLIER_LESSON]);
  expect(await db.puzzles.profile()).toEqual(EARLIER_PROFILE);
  expect(await db.puzzles.attemptedIds()).toEqual(new Set(['0zzzz']));
  expect(await db.games.list()).toEqual([EARLIER_GAME]);
  expect(await db.reviews.get(REVIEW.key)).toEqual(REVIEW);
}

beforeEach(() => {
  // An empty browser profile.
  localStorage.clear();
  vi.stubGlobal('indexedDB', new IDBFactory());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('exportBackup', () => {
  test('holds the settings and everything saved except the review cache', async () => {
    const page = await loadPage();
    await saveEverything(page);
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_766_760_000_000);
    onTestFinished(() => now.mockRestore());

    expect(await page.exportBackup()).toEqual({
      app: 'chess-learn',
      version: 1,
      exportedAt: 1_766_760_000_000,
      settings: { ...SETTINGS, look: 2 },
      lessons: LESSONS,
      puzzleProfile: PROFILE,
      puzzleAttempts: ATTEMPTS,
      games: [OLDER_GAME, NEWER_GAME],
      days: {},
    });
  });

  test('of a browser with nothing saved holds the defaults and empty lists', async () => {
    const { exportBackup } = await loadPage();
    const before = Date.now();
    const backup = await exportBackup();

    expect(backup).toEqual({
      app: 'chess-learn',
      version: 1,
      exportedAt: expect.any(Number),
      settings: { ...DEFAULT_SETTINGS, look: 2 },
      lessons: [],
      puzzleProfile: DEFAULT_PROFILE,
      puzzleAttempts: [],
      games: [],
      days: {},
    });
    expect(backup.exportedAt).toBeGreaterThanOrEqual(before);
    expect(backup.exportedAt).toBeLessThanOrEqual(Date.now());
  });

  test('can be written to a file as JSON and read back unchanged', async () => {
    const page = await loadPage();
    await saveEverything(page);
    const backup = await page.exportBackup();

    expect(JSON.parse(JSON.stringify(backup))).toEqual(backup);
  });
});

describe('importBackup', () => {
  test('export, clear, import: everything is back, also after the page is loaded again', async () => {
    const first = await loadPage();
    await saveEverything(first);
    const file = JSON.stringify(await first.exportBackup());

    await first.db.clear();
    first.updateSettings(DEFAULT_SETTINGS);
    expect(await first.db.lessons.all()).toEqual([]);
    expect(await first.db.games.list()).toEqual([]);

    expect(await first.importBackup(JSON.parse(file))).toEqual({ ok: true });
    await expectEverythingSaved(first);

    await expectEverythingSaved(await loadPage());
  });

  test('replaces what was saved before, the review cache included', async () => {
    const page = await loadPage();
    await saveEarlierData(page);

    expect(await page.importBackup(backupFile())).toEqual({ ok: true });

    await expectEverythingSaved(page);
    expect(await page.db.lessons.get('castling')).toBeUndefined();
    expect(await page.db.puzzles.attempt('0zzzz')).toBeUndefined();
    expect(await page.db.games.get('earlier')).toBeUndefined();
    expect(await page.db.reviews.get(REVIEW.key)).toBeUndefined();
  });

  describe('the last analysis', () => {
    const KEY = 'cl.analysis.current';
    const ANALYSIS = {
      game: { fen: '4k3/8/8/8/8/8/8/4K2R w K - 0 1', headers: {}, moves: [[0, 'h1h7']], at: 1 },
      orientation: 'black',
      asked: null,
    };

    test('is a part of the backup and comes back with it', async () => {
      const first = await loadPage();
      localStorage.setItem(KEY, JSON.stringify(ANALYSIS));
      const file = JSON.parse(JSON.stringify(await first.exportBackup()));
      expect(file.analysis).toEqual(ANALYSIS);

      localStorage.removeItem(KEY);
      // This tab may have a board of its own: it makes room for the one of the file.
      sessionStorage.setItem(KEY, JSON.stringify({ ...ANALYSIS, orientation: 'white' }));
      expect(await first.importBackup(file)).toEqual({ ok: true });
      expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(ANALYSIS);
      expect(sessionStorage.getItem(KEY)).toBeNull();
    });

    test('a backup made before there was one is still read', async () => {
      const page = await loadPage();
      localStorage.setItem(KEY, JSON.stringify(ANALYSIS));
      expect(await page.importBackup(backupFile())).toEqual({ ok: true });
      await expectEverythingSaved(page);
      // Everything is replaced by what the file holds.
      expect(localStorage.getItem(KEY)).toBeNull();
    });

    test('a damaged one makes the whole file invalid', async () => {
      const page = await loadPage();
      const file = { ...backupFile(), analysis: { game: { fen: 5 } } };
      expect(await page.importBackup(file)).toEqual({ ok: false, error: 'invalid' });
    });
  });

  test('tells the subscribers of the settings', async () => {
    const page = await loadPage();
    const listener = vi.fn();
    page.subscribeSettings(listener);

    await page.importBackup(backupFile());

    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('an empty object is not a backup: nothing changes', async () => {
    const page = await loadPage();
    await saveEarlierData(page);

    expect(await page.importBackup({})).toEqual({ ok: false, error: 'invalid' });

    await expectEarlierDataUntouched(page);
    await expectEarlierDataUntouched(await loadPage());
  });

  test.each([
    ['null', () => null],
    ['nothing', () => undefined],
    ['text', () => JSON.stringify(backupFile())],
    ['a number', () => 42],
    ['a list', () => [backupFile()]],
  ])('%s is not a backup: nothing changes', async (_what, make) => {
    const page = await loadPage();
    await saveEarlierData(page);

    expect(await page.importBackup(make())).toEqual({ ok: false, error: 'invalid' });

    await expectEarlierDataUntouched(page);
  });

  type Damage = (file: Record<string, any>) => void; // eslint-disable-line @typescript-eslint/no-explicit-any -- as above

  test.each<[string, Damage]>([
    ['no app', (file) => delete file.app],
    ['another app', (file) => (file.app = 'chess-teach')],
    ['no version', (file) => delete file.version],
    ['a later version', (file) => (file.version = 2)],
    ['the version as text', (file) => (file.version = '1')],
    ['no exportedAt', (file) => delete file.exportedAt],
    ['exportedAt as text', (file) => (file.exportedAt = '2026-12-26')],
    ['exportedAt that is not a number', (file) => (file.exportedAt = Number.NaN)],
    ['exportedAt before 1970', (file) => (file.exportedAt = -1)],
    ['exportedAt later than any date', (file) => (file.exportedAt = LATEST_DATE + 1)],
    ['no settings', (file) => delete file.settings],
    ['settings: null', (file) => (file.settings = null)],
    ['settings: text', (file) => (file.settings = 'blue')],
    ['settings: a list', (file) => (file.settings = [SETTINGS])],
    ['no lessons', (file) => delete file.lessons],
    ['lessons: an object', (file) => (file.lessons = { 'the-rook': LESSONS[1] })],
    ['a lesson: null', (file) => (file.lessons[1] = null)],
    ['a lesson: a list', (file) => (file.lessons[1] = ['the-rook'])],
    ['a lesson without lessonId', (file) => delete file.lessons[1].lessonId],
    ['a lesson with a number as lessonId', (file) => (file.lessons[1].lessonId = 7)],
    ['a lesson with stepIndex as text', (file) => (file.lessons[1].stepIndex = '8')],
    ['a lesson with an endless stepIndex', (file) => (file.lessons[1].stepIndex = Infinity)],
    ['a lesson with a stepIndex below zero', (file) => (file.lessons[1].stepIndex = -1)],
    ['a lesson with a stepIndex between two steps', (file) => (file.lessons[1].stepIndex = 2.5)],
    [
      'a lesson with a stepIndex too large to count to',
      (file) => (file.lessons[1].stepIndex = 1e300),
    ],
    ['a lesson with completed as text', (file) => (file.lessons[1].completed = 'yes')],
    ['a lesson with mistakes: null', (file) => (file.lessons[1].mistakes = null)],
    ['a lesson with mistakes below zero', (file) => (file.lessons[1].mistakes = -1)],
    ['a lesson with half a mistake', (file) => (file.lessons[1].mistakes = 0.5)],
    ['a lesson without updatedAt', (file) => delete file.lessons[1].updatedAt],
    ['a lesson updated before 1970', (file) => (file.lessons[1].updatedAt = -5)],
    [
      'a lesson updated later than any date',
      (file) => (file.lessons[1].updatedAt = LATEST_DATE + 1),
    ],
    ['no puzzleProfile', (file) => delete file.puzzleProfile],
    ['puzzleProfile: null', (file) => (file.puzzleProfile = null)],
    ['puzzleProfile: a list', (file) => (file.puzzleProfile = [PROFILE])],
    ['a profile with rating as text', (file) => (file.puzzleProfile.rating = '846')],
    ['a profile with a rating below zero', (file) => (file.puzzleProfile.rating = -1)],
    ['a profile without solved', (file) => delete file.puzzleProfile.solved],
    ['a profile with solved below zero', (file) => (file.puzzleProfile.solved = -1)],
    ['a profile with half a puzzle solved', (file) => (file.puzzleProfile.solved = 0.5)],
    ['a profile with failed: null', (file) => (file.puzzleProfile.failed = null)],
    ['a profile with failed below zero', (file) => (file.puzzleProfile.failed = -2)],
    ['a profile with half a puzzle failed', (file) => (file.puzzleProfile.failed = 3.5)],
    ['a profile with streak as a truth value', (file) => (file.puzzleProfile.streak = true)],
    ['a profile with a streak below zero', (file) => (file.puzzleProfile.streak = -1)],
    ['a profile with a streak that is not whole', (file) => (file.puzzleProfile.streak = 2.5)],
    ['a profile without bestStreak', (file) => delete file.puzzleProfile.bestStreak],
    ['a profile with a bestStreak below zero', (file) => (file.puzzleProfile.bestStreak = -4)],
    [
      'a profile with a bestStreak that is not whole',
      (file) => (file.puzzleProfile.bestStreak = 4.5),
    ],
    ['no puzzleAttempts', (file) => delete file.puzzleAttempts],
    ['puzzleAttempts: a number', (file) => (file.puzzleAttempts = 2)],
    ['an attempt: text', (file) => (file.puzzleAttempts[0] = '00sHx')],
    ['an attempt without puzzleId', (file) => delete file.puzzleAttempts[0].puzzleId],
    ['an attempt with solved as a number', (file) => (file.puzzleAttempts[0].solved = 1)],
    ['an attempt with ratingAfter: null', (file) => (file.puzzleAttempts[0].ratingAfter = null)],
    [
      'an attempt with a ratingAfter below zero',
      (file) => (file.puzzleAttempts[0].ratingAfter = -1),
    ],
    ['an attempt with at as text', (file) => (file.puzzleAttempts[0].at = 'yesterday')],
    ['an attempt made before 1970', (file) => (file.puzzleAttempts[0].at = -1)],
    [
      'an attempt made later than any date',
      (file) => (file.puzzleAttempts[0].at = LATEST_DATE + 1),
    ],
    ['no games', (file) => delete file.games],
    ['games: null', (file) => (file.games = null)],
    ['a game: a number', (file) => (file.games[0] = 1)],
    ['a game without id', (file) => delete file.games[0].id],
    ['a game with pgn as a list', (file) => (file.games[0].pgn = ['e4', 'e5'])],
    ['a game without white', (file) => delete file.games[0].white],
    ['a game with black: null', (file) => (file.games[0].black = null)],
    ['a game without result', (file) => delete file.games[0].result],
    ['a game from an unknown source', (file) => (file.games[0].source = 'chess.com')],
    ['a game without source', (file) => delete file.games[0].source],
    ['a game with createdAt as text', (file) => (file.games[0].createdAt = '2026-12-26')],
    ['a game older than any date', (file) => (file.games[0].createdAt = -LATEST_DATE - 1)],
    ['a game created later than any date', (file) => (file.games[0].createdAt = LATEST_DATE + 1)],
    ['a game with meta as text', (file) => (file.games[1].meta = 'imported')],
    ['a game with meta as a list', (file) => (file.games[1].meta = ['imported'])],
    ['a game with meta: null', (file) => (file.games[1].meta = null)],
  ])('a file with %s is not a backup: nothing changes', async (_what, damage) => {
    const page = await loadPage();
    await saveEarlierData(page);
    const file = backupFile();
    damage(file);

    expect(await page.importBackup(file)).toEqual({ ok: false, error: 'invalid' });

    await expectEarlierDataUntouched(page);
  });

  test('settings are taken one by one: a bad one gets its default, an unknown one is dropped', async () => {
    const page = await loadPage();
    await saveEarlierData(page);
    const file = backupFile();
    file.settings = { boardTheme: 'pink', notation: 'latin', theme: 'dark' };

    expect(await page.importBackup(file)).toEqual({ ok: true });

    // Not `brown` and volume 1, which this browser had: settings are replaced like the rest.
    expect(page.getSettings()).toEqual({ ...DEFAULT_SETTINGS, notation: 'latin' });
  });

  test('what a backup holds beyond the known fields is left out', async () => {
    const page = await loadPage();
    const file = backupFile();
    file.reviews = [REVIEW];
    file.lessons[0].note = 'not a field of lesson progress';
    file.puzzleProfile.name = 'anna';
    file.puzzleAttempts[0].seconds = 31;
    file.games[0].opening = 'C20';

    expect(await page.importBackup(file)).toEqual({ ok: true });

    await expectEverythingSaved(page);
    expect(await page.db.reviews.get(REVIEW.key)).toBeUndefined();
  });

  test('a game without meta is a game', async () => {
    const page = await loadPage();
    const file = backupFile();
    delete file.games[1].meta;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    const saved = await page.db.games.get('g2');
    expect(saved).toEqual({
      id: 'g2',
      pgn: '1. d4 d5 1/2-1/2',
      white: 'anna',
      black: 'boris',
      result: '1/2-1/2',
      source: 'lichess',
      createdAt: 1_766_800_000_000,
    });
    expect(saved).not.toHaveProperty('meta');
  });

  test('a lesson at its first step, without a mistake, is a lesson', async () => {
    const page = await loadPage();
    const file = backupFile();
    file.lessons[0].stepIndex = 0;
    file.lessons[0].mistakes = 0;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.lessons.get('the-fork')).toEqual({
      lessonId: 'the-fork',
      stepIndex: 0,
      completed: false,
      mistakes: 0,
      updatedAt: 1_766_750_000_000,
    });
  });

  test('what was skipped is a part of the backup and comes back with it', async () => {
    const page = await loadPage();
    const file = backupFile();
    file.lessons[0].skipped = true;
    file.lessons[1].skippedSteps = [2, 5];
    expect(await page.importBackup(file)).toEqual({ ok: true });

    const { lessons, settings } = await page.exportBackup();
    expect(lessons).toEqual([
      { ...LESSONS[0], skipped: true },
      { ...LESSONS[1], skippedSteps: [2, 5] },
    ]);
    expect(settings.rulesSkipped).toBe(true);
  });

  test('the pieces of an older backup give way to the new ones, those of a newer one stay', async () => {
    const page = await loadPage();
    const file = backupFile();
    delete file.settings.look;
    expect(await page.importBackup(file)).toEqual({ ok: true });
    expect(page.getSettings()).toEqual({ ...SETTINGS, pieceSet: 'carved' });

    page.updateSettings({ pieceSet: 'standard' });
    const newer = JSON.parse(JSON.stringify(await page.exportBackup()));
    page.updateSettings({ pieceSet: 'kaneo' });
    expect(await page.importBackup(newer)).toEqual({ ok: true });
    expect(page.getSettings().pieceSet).toBe('standard');
  });

  test('a backup made before anything could be skipped is still read', async () => {
    const page = await loadPage();
    const file = backupFile();
    delete file.settings.rulesSkipped;
    delete file.settings.asksSure;
    expect(await page.importBackup(file)).toEqual({ ok: true });
    expect(page.getSettings()).toEqual({ ...SETTINGS, rulesSkipped: false, asksSure: false });
    expect(await page.db.lessons.get('the-fork')).not.toHaveProperty('skipped');
  });

  test.each([
    ['skipped', 'yes'],
    ['skippedSteps', 3],
    ['skippedSteps', [1.5]],
  ])('a lesson with a damaged "%s" makes the file invalid', async (field, value) => {
    const page = await loadPage();
    const file = backupFile();
    file.lessons[0][field] = value;
    expect(await page.importBackup(file)).toEqual({ ok: false, error: 'invalid' });
  });

  test('a rating need not be a whole number', async () => {
    const page = await loadPage();
    const file = backupFile();
    file.puzzleProfile.rating = 846.5;
    file.puzzleAttempts[0].ratingAfter = 812.5;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.puzzles.profile()).toEqual({ ...PROFILE, rating: 846.5 });
    expect(await page.db.puzzles.attempt('00sHx')).toEqual({ ...ATTEMPTS[0], ratingAfter: 812.5 });
  });

  test('a game may be older than 1970', async () => {
    const page = await loadPage();
    const file = backupFile();
    // 21 June 1851, the day the Immortal Game was played.
    file.games[0].createdAt = -3_740_515_200_000;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.games.get('g1')).toEqual({
      ...OLDER_GAME,
      createdAt: -3_740_515_200_000,
    });
  });

  test('times at the very edge of what is taken are taken', async () => {
    const page = await loadPage();
    const file = backupFile();
    file.exportedAt = 0;
    file.lessons[0].updatedAt = 0;
    file.puzzleAttempts[0].at = LATEST_DATE;
    file.games[0].createdAt = -LATEST_DATE;
    file.games[1].createdAt = LATEST_DATE;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.lessons.get('the-fork')).toEqual({ ...LESSONS[0], updatedAt: 0 });
    expect(await page.db.puzzles.attempt('00sHx')).toEqual({
      ...ATTEMPTS[0],
      at: 8_640_000_000_000_000,
    });
    expect(await page.db.games.list()).toEqual([
      { ...NEWER_GAME, createdAt: 8_640_000_000_000_000 },
      { ...OLDER_GAME, createdAt: -8_640_000_000_000_000 },
    ]);
  });

  test.each(['play', 'pgn', 'lichess', 'chesscom'])('a game from %s is a game', async (source) => {
    const page = await loadPage();
    const file = backupFile();
    file.games[0].source = source;

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.games.get('g1')).toEqual({ ...OLDER_GAME, source });
  });

  test('empty lists are a backup: importing it leaves nothing saved', async () => {
    const page = await loadPage();
    await saveEarlierData(page);
    const file = backupFile();
    file.lessons = [];
    file.puzzleAttempts = [];
    file.games = [];
    file.puzzleProfile = { ...DEFAULT_PROFILE };

    expect(await page.importBackup(file)).toEqual({ ok: true });

    expect(await page.db.lessons.all()).toEqual([]);
    expect(await page.db.puzzles.profile()).toEqual(DEFAULT_PROFILE);
    expect(await page.db.puzzles.attemptedIds()).toEqual(new Set());
    expect(await page.db.games.list()).toEqual([]);
  });
});

describe('without storage', () => {
  beforeEach(() => {
    vi.stubGlobal('indexedDB', undefined);
    vi.stubGlobal('localStorage', undefined);
  });

  test('export, clear, import works from memory', async () => {
    const page = await loadPage();
    await saveEverything(page);
    const file = JSON.parse(JSON.stringify(await page.exportBackup()));

    await page.db.clear();
    page.updateSettings(DEFAULT_SETTINGS);
    expect(await page.importBackup(file)).toEqual({ ok: true });

    await expectEverythingSaved(page);
  });

  test('what is imported is a copy: changing the object afterwards changes nothing', async () => {
    const page = await loadPage();
    const file = backupFile();

    await page.importBackup(file);
    file.lessons[0].stepIndex = 99;
    file.games[1].meta.url = 'changed after the import';
    file.puzzleProfile.rating = 1;

    await expectEverythingSaved(page);
  });

  test('an invalid backup changes nothing', async () => {
    const page = await loadPage();
    await saveEarlierData(page);

    expect(await page.importBackup({ app: 'chess-learn' })).toEqual({
      ok: false,
      error: 'invalid',
    });

    await expectEarlierDataUntouched(page);
  });
});

/** What the learner saves while a backup is being imported: the next step of a lesson in it. */
const LATER_STEP = {
  lessonId: 'the-fork',
  stepIndex: 3,
  completed: false,
  mistakes: 1,
  updatedAt: 1_766_770_000_000,
};

/**
 * Lets IndexedDB take every row of an import but the newer game, which `fail` deals with.
 * The returned function lets it take that game again.
 */
function failOnTheNewerGame(
  fail: (request: IDBRequest, transaction: IDBTransaction) => void,
): () => void {
  const put = IDBObjectStore.prototype.put;
  const spy = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
    this: IDBObjectStore,
    ...args
  ) {
    const request = put.apply(this, args);
    if (args[0].id === NEWER_GAME.id) fail(request, this.transaction);
    return request;
  });
  onTestFinished(() => spy.mockRestore());
  return () => spy.mockRestore();
}

describe.each<[how: string, fail: (request: IDBRequest, transaction: IDBTransaction) => void]>([
  [
    'refuses a row outright',
    () => {
      throw new DOMException('Internal error.', 'UnknownError');
    },
  ],
  [
    'runs out of room when the transaction gets its turn',
    (request, transaction) => request.addEventListener('success', () => transaction.abort()),
  ],
])('when the disk %s in the middle of an import', (_how, fail) => {
  test('the page goes on with the imported data', async () => {
    const page = await loadPage();
    await saveEarlierData(page);
    failOnTheNewerGame(fail);

    expect(await page.importBackup(backupFile())).toEqual({ ok: true });

    await expectEverythingSaved(page);
    expect(await page.db.lessons.get('castling')).toBeUndefined();
    expect(await page.db.reviews.get(REVIEW.key)).toBeUndefined();
  });

  test('the disk keeps all of the old data and none of the new', async () => {
    const first = await loadPage();
    await saveEarlierData(first);
    const repair = failOnTheNewerGame(fail);

    await first.importBackup(backupFile());
    repair();

    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([EARLIER_LESSON]);
    expect(await second.db.puzzles.profile()).toEqual(EARLIER_PROFILE);
    expect(await second.db.puzzles.attemptedIds()).toEqual(new Set(['0zzzz']));
    expect(await second.db.games.list()).toEqual([EARLIER_GAME]);
    expect(await second.db.reviews.get(REVIEW.key)).toEqual(REVIEW);
  });

  test('a lesson step saved while the import is under way is kept', async () => {
    const page = await loadPage();
    await saveEarlierData(page);
    failOnTheNewerGame(fail);

    const [result] = await Promise.all([
      page.importBackup(backupFile()),
      page.db.lessons.put(LATER_STEP),
    ]);

    expect(result).toEqual({ ok: true });
    expect(await page.db.lessons.all()).toEqual([LATER_STEP, LESSONS[1]]);
  });
});

describe('when the disk fails at first and takes the second try', () => {
  /** The first try of an import runs out of room. Its second try must not undo a later change. */
  function failTheFirstTryOfAnImport(): void {
    let tries = 0;
    failOnTheNewerGame((request, transaction) => {
      if ((tries += 1) === 1) request.addEventListener('success', () => transaction.abort());
    });
  }

  test('a lesson step saved while an import is under way is kept', async () => {
    const first = await loadPage();
    await saveEarlierData(first);
    failTheFirstTryOfAnImport();

    const [result] = await Promise.all([
      first.importBackup(backupFile()),
      first.db.lessons.put(LATER_STEP),
    ]);

    expect(result).toEqual({ ok: true });
    expect(await first.db.lessons.all()).toEqual([LATER_STEP, LESSONS[1]]);
    const second = await loadPage();
    expect(await second.db.lessons.all()).toEqual([LATER_STEP, LESSONS[1]]);
  });

  test('a game of the backup that is removed while the import is under way is gone', async () => {
    const first = await loadPage();
    await saveEarlierData(first);
    failTheFirstTryOfAnImport();

    const [result] = await Promise.all([
      first.importBackup(backupFile()),
      first.db.games.remove(OLDER_GAME.id),
    ]);

    expect(result).toEqual({ ok: true });
    expect(await first.db.games.list()).toEqual([NEWER_GAME]);
    const second = await loadPage();
    expect(await second.db.games.list()).toEqual([NEWER_GAME]);
  });

  test('an import asked for while clear is under way is not undone by it', async () => {
    const first = await loadPage();
    await saveEarlierData(first);
    // The second try of clear must not come after the import.
    const clear = IDBObjectStore.prototype.clear;
    let clears = 0;
    const spy = vi.spyOn(IDBObjectStore.prototype, 'clear').mockImplementation(function (
      this: IDBObjectStore,
    ) {
      const request = clear.apply(this);
      if ((clears += 1) === 1) request.addEventListener('success', () => this.transaction.abort());
      return request;
    });
    onTestFinished(() => spy.mockRestore());

    const [, result] = await Promise.all([first.db.clear(), first.importBackup(backupFile())]);

    expect(result).toEqual({ ok: true });
    await expectEverythingSaved(first);
    await expectEverythingSaved(await loadPage());
  });
});
