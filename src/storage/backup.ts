// A backup is everything the site has saved in this browser, as one object that can be
// written to a file as JSON: the settings, lesson progress, puzzle results and games.
// Cached reviews are left out, because they can be worked out again.
import {
  readSavedData,
  replaceSavedData,
  type LessonProgress,
  type PuzzleAttempt,
  type PuzzleProfile,
  type StoredGame,
} from './db';
import { getSettings, settingsFrom, updateSettings, type Settings } from './settings';

export interface Backup {
  app: 'chess-learn';
  version: 1;
  exportedAt: number;
  settings: Settings;
  lessons: LessonProgress[];
  puzzleProfile: PuzzleProfile;
  puzzleAttempts: PuzzleAttempt[];
  games: StoredGame[];
}

export async function exportBackup(): Promise<Backup> {
  const saved = await readSavedData();
  return {
    app: 'chess-learn',
    version: 1,
    exportedAt: Date.now(),
    settings: getSettings(),
    ...saved,
  };
}

/**
 * Replaces the settings and everything that is saved with what `data` holds. `data` is what
 * was read from a file, so it may be anything: unless it has the shape of a backup, nothing
 * is changed.
 */
export async function importBackup(
  data: unknown,
): Promise<{ ok: true } | { ok: false; error: 'invalid' }> {
  const backup = backupFrom(data);
  if (!backup) return { ok: false, error: 'invalid' };
  await replaceSavedData(backup);
  updateSettings(backup.settings);
  return { ok: true };
}

// --- Checking what a file holds ---
//
// Each `…From` function returns its value built again from the fields it knows, so nothing
// else gets saved, or null when the value does not have the right shape.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

const GAME_SOURCES: Record<StoredGame['source'], true> = {
  play: true,
  pgn: true,
  lichess: true,
  chesscom: true,
};

function isGameSource(value: unknown): value is StoredGame['source'] {
  return isString(value) && Object.hasOwn(GAME_SOURCES, value);
}

function lessonFrom(value: unknown): LessonProgress | null {
  if (!isObject(value)) return null;
  const { lessonId, stepIndex, completed, mistakes, updatedAt } = value;
  return isString(lessonId) &&
    isNumber(stepIndex) &&
    isBoolean(completed) &&
    isNumber(mistakes) &&
    isNumber(updatedAt)
    ? { lessonId, stepIndex, completed, mistakes, updatedAt }
    : null;
}

function profileFrom(value: unknown): PuzzleProfile | null {
  if (!isObject(value)) return null;
  const { rating, solved, failed, streak, bestStreak } = value;
  return isNumber(rating) &&
    isNumber(solved) &&
    isNumber(failed) &&
    isNumber(streak) &&
    isNumber(bestStreak)
    ? { rating, solved, failed, streak, bestStreak }
    : null;
}

function attemptFrom(value: unknown): PuzzleAttempt | null {
  if (!isObject(value)) return null;
  const { puzzleId, solved, ratingAfter, at } = value;
  return isString(puzzleId) && isBoolean(solved) && isNumber(ratingAfter) && isNumber(at)
    ? { puzzleId, solved, ratingAfter, at }
    : null;
}

function gameFrom(value: unknown): StoredGame | null {
  if (!isObject(value)) return null;
  const { id, pgn, white, black, result, source, createdAt, meta } = value;
  if (
    !isString(id) ||
    !isString(pgn) ||
    !isString(white) ||
    !isString(black) ||
    !isString(result) ||
    !isGameSource(source) ||
    !isNumber(createdAt) ||
    (meta !== undefined && !isObject(meta))
  ) {
    return null;
  }
  const game: StoredGame = { id, pgn, white, black, result, source, createdAt };
  if (meta) game.meta = meta;
  return game;
}

function listFrom<T>(value: unknown, itemFrom: (item: unknown) => T | null): T[] | null {
  if (!Array.isArray(value)) return null;
  const items: T[] = [];
  for (const entry of value) {
    const item = itemFrom(entry);
    if (item === null) return null;
    items.push(item);
  }
  return items;
}

function backupFrom(data: unknown): Backup | null {
  if (!isObject(data) || data.app !== 'chess-learn' || data.version !== 1) return null;
  const { exportedAt, settings } = data;
  const lessons = listFrom(data.lessons, lessonFrom);
  const puzzleProfile = profileFrom(data.puzzleProfile);
  const puzzleAttempts = listFrom(data.puzzleAttempts, attemptFrom);
  const games = listFrom(data.games, gameFrom);
  if (!isNumber(exportedAt) || !isObject(settings)) return null;
  if (!lessons || !puzzleProfile || !puzzleAttempts || !games) return null;
  return {
    app: 'chess-learn',
    version: 1,
    exportedAt,
    // Settings follow their own rule, the one for what is found in localStorage:
    // an unknown key is dropped, and a missing or invalid value takes its default.
    settings: settingsFrom(settings),
    lessons,
    puzzleProfile,
    puzzleAttempts,
    games,
  };
}
