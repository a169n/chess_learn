// The level that a puzzle has brought: what a level is, is in src/lib/level.ts.
import { levelOf } from '@/lib/level';
import type { TrainerState } from './trainer';

/**
 * The level that the puzzle on the board has brought the learner to, for as long as the try
 * that solved it stands there; null when it has brought none.
 */
export function levelReached({ solver, profile, change, noted }: TrainerState): number | null {
  // `change` says that the figures count this puzzle already, and so does `noted` of a mistake.
  if (!solver || !profile || (change === null && !noted?.counts)) return null;
  if (solver.phase !== 'solved' || solver.isPractice || !solver.result?.solved) return null;
  const { level, done } = levelOf(profile.solved);
  return level > 1 && done === 0 ? level : null;
}
