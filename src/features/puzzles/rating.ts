// The learner's puzzle rating (Elo) and what a result does to the saved figures.
//
//     const { profile, attempt, change } = recordResult(oldProfile, puzzle, result, Date.now());
//     db.puzzles.saveProfile(profile);
//     db.puzzles.putAttempt(attempt);
//
// A puzzle has one result, the first one: `SolverState.result` in solver.ts goes from null to
// a result once and never changes again. Call this at that moment and at no other.
import type { PuzzleAttempt, PuzzleProfile } from '@/storage';

/** How a puzzle went. */
export interface PuzzleResult {
  /** Solved without a wrong move and without a look at the solution. */
  solved: boolean;
  /** The learner has asked for a hint. */
  hinted: boolean;
}

/** The most a rating can move in one puzzle. */
const K = 32;
const MIN_RATING = 100;

/** The chance, from 0 to 1, that Elo gives the learner against the puzzle. */
export function expectedScore(rating: number, puzzleRating: number): number {
  return 1 / (1 + 10 ** ((puzzleRating - rating) / 400));
}

/** The rating after a puzzle, a whole number. A hint halves the gain; it changes no loss. */
export function ratingAfter(rating: number, puzzleRating: number, result: PuzzleResult): number {
  const expected = expectedScore(rating, puzzleRating);
  const change = result.solved ? K * (1 - expected) * (result.hinted ? 0.5 : 1) : -K * expected;
  return Math.max(MIN_RATING, Math.round(rating + change));
}

export interface RecordedResult {
  profile: PuzzleProfile;
  attempt: PuzzleAttempt;
  /** By how much the rating has moved: 16, -3. */
  change: number;
}

/** The learner's figures after a puzzle, and the row that says it has been attempted. */
export function recordResult(
  profile: PuzzleProfile,
  puzzle: { id: string; rating: number },
  result: PuzzleResult,
  at: number,
): RecordedResult {
  const rating = ratingAfter(profile.rating, puzzle.rating, result);
  const streak = result.solved ? profile.streak + 1 : 0;
  return {
    profile: {
      rating,
      solved: profile.solved + (result.solved ? 1 : 0),
      failed: profile.failed + (result.solved ? 0 : 1),
      streak,
      bestStreak: Math.max(profile.bestStreak, streak),
    },
    attempt: { puzzleId: puzzle.id, solved: result.solved, ratingAfter: rating, at },
    change: rating - Math.round(profile.rating),
  };
}

/**
 * The same after the puzzle of the day. It was not chosen for the strength of the learner, and it is a
 * gift: it moves no rating, ends no row and is never one of those that were not solved. At the first
 * try it is one more solved puzzle, for the level and the rank.
 */
export function recordDay(
  profile: PuzzleProfile,
  puzzle: { id: string },
  { solved }: PuzzleResult,
  at: number,
): RecordedResult {
  return {
    profile: { ...profile, solved: profile.solved + (solved ? 1 : 0) },
    attempt: { puzzleId: puzzle.id, solved, ratingAfter: profile.rating, at },
    change: 0,
  };
}
