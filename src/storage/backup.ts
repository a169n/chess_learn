// A backup is everything the site has saved in this browser, as one object that can be
// written to a file as JSON: the settings, lesson progress, puzzle results, games, the openings,
// the learner's own mistakes and the last analysis.
// Cached reviews are left out, because they can be worked out again.
import {
  readSavedData,
  replaceSavedData,
  type LessonProgress,
  type PuzzleAttempt,
  type PuzzleProfile,
  type StoredGame,
} from './db';
import { analysisFrom, replaceAnalysis, savedAnalysis, type SavedAnalysis } from './lastAnalysis';
import {
  mistakeBook,
  mistakesFrom,
  replaceMistakes,
  toStoredMistakes,
  type StoredMistakes,
} from './mistakes';
import { openingRowFrom, openingRows, replaceOpeningRows, type OpeningProgress } from './openings';
import {
  getSettings,
  settingsFrom,
  toStored,
  updateSettings,
  type StoredSettings,
} from './settings';

export interface Backup {
  app: 'chess-learn';
  version: 1;
  exportedAt: number;
  settings: StoredSettings;
  lessons: LessonProgress[];
  puzzleProfile: PuzzleProfile;
  puzzleAttempts: PuzzleAttempt[];
  games: StoredGame[];
  /** The analysis board as it was last left. Not there when there is none, or in an older file. */
  analysis?: SavedAnalysis;
  /** The lines of openings that were learnt. Not there when there are none, or in an older file. */
  openings?: OpeningProgress[];
  /** The learner's own mistakes as puzzles. Not there when there are none, or in an older file. */
  mistakes?: StoredMistakes;
}

export async function exportBackup(): Promise<Backup> {
  const saved = await readSavedData();
  const analysis = savedAnalysis('browser');
  const openings = Object.values(openingRows());
  const mistakes = mistakeBook();
  return {
    app: 'chess-learn',
    version: 1,
    exportedAt: Date.now(),
    settings: toStored(getSettings()),
    ...saved,
    ...(analysis && { analysis }),
    ...(openings.length > 0 && { openings }),
    ...(mistakes.rows.length + mistakes.looked.length > 0 && {
      mistakes: toStoredMistakes(mistakes),
    }),
  };
}

/**
 * Replaces the settings and everything that is saved with what `data` holds. `data` is what
 * was read from a file, so it may be anything: unless it has the shape of a backup, with
 * numbers that can be what they stand for, nothing is changed.
 */
export async function importBackup(
  data: unknown,
): Promise<{ ok: true } | { ok: false; error: 'invalid' }> {
  const backup = backupFrom(data);
  if (!backup) return { ok: false, error: 'invalid' };
  await replaceSavedData(backup);
  updateSettings(backup.settings);
  replaceAnalysis(backup.analysis ?? null);
  replaceOpeningRows(backup.openings ?? []);
  replaceMistakes(mistakesFrom(backup.mistakes));
  return { ok: true };
}

// --- Checking what a file holds ---
//
// Each `…From` function returns its value built again from the fields it knows, so nothing
// else gets saved, or null when the value does not have the right shape or holds a number
// that cannot be what it stands for: half a step, a time that no date can hold.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** How many of something, or a place in a list: a whole number from zero up. */
function isCount(value: unknown): value is number {
  return isNumber(value) && Number.isSafeInteger(value) && value >= 0;
}

/** A puzzle rating. It need not be whole, and it is never below zero. */
function isRating(value: unknown): value is number {
  return isNumber(value) && value >= 0;
}

/** The last millisecond a date can hold, counted from 1970. The first is as far before 1970. */
const LATEST_DATE = 8.64e15;

/** A time in milliseconds since 1970 that a date can hold: beyond that, no page could show it. */
function isDate(value: unknown): value is number {
  return isNumber(value) && Math.abs(value) <= LATEST_DATE;
}

/** The time at which this site saved something, as `Date.now()` gave it: never before 1970. */
function isTimeOfSaving(value: unknown): value is number {
  return isDate(value) && value >= 0;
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
  const { lessonId, stepIndex, completed, mistakes, updatedAt, skippedSteps, skipped } = value;
  if (
    !isString(lessonId) ||
    !isCount(stepIndex) ||
    !isBoolean(completed) ||
    !isCount(mistakes) ||
    !isTimeOfSaving(updatedAt) ||
    // Neither is there in an older file.
    (skippedSteps !== undefined && !(Array.isArray(skippedSteps) && skippedSteps.every(isCount))) ||
    (skipped !== undefined && skipped !== true)
  ) {
    return null;
  }
  const lesson: LessonProgress = { lessonId, stepIndex, completed, mistakes, updatedAt };
  if (skippedSteps) lesson.skippedSteps = [...skippedSteps];
  if (skipped) lesson.skipped = true;
  return lesson;
}

function profileFrom(value: unknown): PuzzleProfile | null {
  if (!isObject(value)) return null;
  const { rating, solved, failed, streak, bestStreak } = value;
  return isRating(rating) &&
    isCount(solved) &&
    isCount(failed) &&
    isCount(streak) &&
    isCount(bestStreak)
    ? { rating, solved, failed, streak, bestStreak }
    : null;
}

function attemptFrom(value: unknown): PuzzleAttempt | null {
  if (!isObject(value)) return null;
  const { puzzleId, solved, ratingAfter, at } = value;
  return isString(puzzleId) && isBoolean(solved) && isRating(ratingAfter) && isTimeOfSaving(at)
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
    // Not `isTimeOfSaving`: a game can be older than 1970, and this may be the day it was played.
    !isDate(createdAt) ||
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
  if (!isTimeOfSaving(exportedAt) || !isObject(settings)) return null;
  if (!lessons || !puzzleProfile || !puzzleAttempts || !games) return null;
  const analysis = data.analysis === undefined ? undefined : analysisFrom(data.analysis);
  if (analysis === null) return null;
  const openings = data.openings === undefined ? [] : listFrom(data.openings, openingRowFrom);
  if (!openings) return null;
  const mistakes = data.mistakes === undefined ? undefined : mistakesFrom(data.mistakes, true);
  if (mistakes === null) return null;
  return {
    app: 'chess-learn',
    version: 1,
    exportedAt,
    // Settings follow their own rule, the one for what is found in localStorage:
    // an unknown key is dropped, and a missing or invalid value takes its default.
    settings: toStored(settingsFrom(settings)),
    lessons,
    puzzleProfile,
    puzzleAttempts,
    games,
    ...(analysis && { analysis }),
    ...(openings.length > 0 && { openings }),
    ...(mistakes && { mistakes: toStoredMistakes(mistakes) }),
  };
}
