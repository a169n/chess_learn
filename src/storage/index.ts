// Everything the site keeps in the learner's browser: settings and the last analysis in
// localStorage, and saved data in IndexedDB. Both work from memory where the browser offers no storage.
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

export { exportBackup, importBackup } from './backup';
export type { Backup } from './backup';
