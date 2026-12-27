// What there is to solve today of the learner's own mistakes: first what comes back, then what is
// new, the newest game first, ten in all. Whoever wants more takes ten more.
import { isWaiting, type Mistake } from '@/storage';

export const A_DAY = 10;

export interface Today {
  /** What can be asked now, in this order; no more than the day still has. */
  next: Mistake[];
  /** How many were tried today, and how many the day has in all. */
  done: number;
  total: number;
  /** Everything that waits, also what goes over the day. */
  waiting: number;
}

function startOfDay(now: number): number {
  return new Date(now).setHours(0, 0, 0, 0);
}

const isDue = (row: Mistake) => row.dueAt !== null;

function inOrder(a: Mistake, b: Mistake): number {
  if (isDue(a) !== isDue(b)) return isDue(a) ? -1 : 1;
  if (isDue(a)) return a.dueAt! - b.dueAt! || a.triedAt! - b.triedAt!;
  // In one game the order is that of the game.
  return b.madeAt - a.madeAt || (a.games[0]?.[1] ?? 0) - (b.games[0]?.[1] ?? 0);
}

const isFrom = (row: Mistake, game: string) => row.games.some(([id]) => id === game);

/**
 * `game`: only the mistakes of this game. They are few, and were asked for: the day does not count.
 * `limit`: how many the day has.
 */
export function todayOf(
  rows: Mistake[],
  now: number,
  { game = null, limit = A_DAY }: { game?: string | null; limit?: number } = {},
): Today {
  const own = game === null ? rows : rows.filter((row) => isFrom(row, game));
  const since = startOfDay(now);
  const done = own.filter(({ triedAt }) => triedAt !== null && triedAt >= since).length;
  const waiting = own.filter((row) => isWaiting(row, now)).sort(inOrder);
  const next = waiting.slice(0, game === null ? Math.max(0, limit - done) : undefined);
  return { next, done, total: done + next.length, waiting: waiting.length };
}

/** How many of a game wait, for the list of games. */
export function waitingByGame(rows: Mistake[], now: number): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (!isWaiting(row, now)) continue;
    for (const [game] of row.games) counts.set(game, (counts.get(game) ?? 0) + 1);
  }
  return counts;
}

/** The day on which the next one comes back; null when none does. */
export function nextDay(rows: Mistake[], now: number): number | null {
  const days = rows.flatMap((row) =>
    !row.away && row.dueAt !== null && row.dueAt > now ? [row.dueAt] : [],
  );
  return days.length > 0 ? Math.min(...days) : null;
}
