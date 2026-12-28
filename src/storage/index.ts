// Everything the site keeps in the learner's browser: settings, the last analysis, the
// openings, the learner's mistakes and the days of the puzzle of the day in localStorage, and saved data in IndexedDB. Both work from memory where the browser offers no storage.
export {
  ANIMATION_MS,
  DEFAULT_SETTINGS,
  LOOK,
  REVIEW_DEPTH,
  getSettings,
  subscribeSettings,
  updateSettings,
  useSettings,
} from './settings';
export type { Settings } from './settings';

export { DEFAULT_PUZZLE_PROFILE, db } from './db';
export type { LessonProgress, PuzzleAttempt, PuzzleProfile, StoredGame, StoredReview } from './db';

export { learnerOf, outcomeFor, savedAgain } from './games';
export type { Outcome } from './games';

export { saveAnalysis, savedAnalysis } from './lastAnalysis';
export type { PackedGame, SavedAnalysis } from './lastAnalysis';

export {
  dayAfter,
  daysUntil,
  isDue,
  isKnown,
  lineKey,
  notePractice,
  noteRead,
  openingRows,
  replaceOpeningRows,
  useOpeningRows,
} from './openings';
export type { OpeningProgress } from './openings';

export {
  areMistakesKept,
  isLearnt,
  isWaiting,
  lookedKey,
  mistakeBook,
  noteGame,
  noteTry,
  putAway,
  replaceMistakes,
  useMistakes,
} from './mistakes';
export type {
  FoundMistake,
  Mistake,
  MistakeBook,
  MistakeGoal,
  MistakePlace,
  MistakePuzzle,
} from './mistakes';

export { DAYS_KEY, areDaysKept, dayBook, noteDay, replaceDays, useDays } from './days';
export type { DayBook, DaySolved } from './days';

export { exportBackup, importBackup } from './backup';
export type { Backup } from './backup';
