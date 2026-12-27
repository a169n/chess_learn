// The learner's level. It is reckoned from the number of solved puzzles and stored nowhere:
// level 1 at the start, and each level takes 5 puzzles more than the one before it, so that
// 5, 15, 30, 50 … solved puzzles are the levels 2, 3, 4, 5 …
import type { TrainerState } from './trainer';

const STEP = 5;

export interface Level {
  level: number;
  /** Puzzles solved since this level was reached. */
  done: number;
  /** Puzzles from this level to the next one. */
  needed: number;
}

export function levelOf(solved: number): Level {
  let level = 1;
  let done = Math.max(0, Math.floor(solved) || 0);
  while (done >= STEP * level) {
    done -= STEP * level;
    level += 1;
  }
  return { level, done, needed: STEP * level };
}

/**
 * The level that the puzzle on the board has brought the learner to, for as long as the try
 * that solved it stands there; null when it has brought none.
 */
export function levelReached({ solver, profile, change }: TrainerState): number | null {
  // `change` says that the figures count this puzzle already.
  if (!solver || !profile || change === null) return null;
  if (solver.phase !== 'solved' || solver.isPractice || !solver.result?.solved) return null;
  const { level, done } = levelOf(profile.solved);
  return level > 1 && done === 0 ? level : null;
}
