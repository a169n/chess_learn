// The learner's level. It is reckoned from the number of solved puzzles and stored nowhere:
// level 1 at the start, and each level takes 5 puzzles more than the one before it, so that
// 5, 15, 30, 50 … solved puzzles are the levels 2, 3, 4, 5 …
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

/** How many puzzles are solved in all when a level is reached. */
export function solvedAt(level: number): number {
  return (STEP * level * (level - 1)) / 2;
}
