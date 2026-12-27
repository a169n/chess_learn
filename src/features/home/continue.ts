// What the home page offers a learner who comes back, from what is saved in the browser.
import type { LessonProgress, PuzzleProfile, StoredGame } from '@/storage';

/** What the home page knows of a lesson; the title is ready to be shown. */
export interface HomeLesson {
  id: string;
  title: string;
}

export interface SavedWork {
  lessons: LessonProgress[];
  profile: PuzzleProfile;
  /** Newest first, as `db.games.list()` gives them. */
  games: StoredGame[];
}

/** Each is null when there is nothing of its kind to go on with. */
export interface ContinueItems {
  lesson: HomeLesson | null;
  /** The puzzle rating, as a whole number. */
  rating: number | null;
  game: StoredGame | null;
}

/**
 * The lesson is the one that "Continue" on the course map leads to: the first that is not
 * done. `course` is every lesson on the site, in teaching order.
 */
export function continueFrom(course: HomeLesson[], saved: SavedWork): ContinueItems {
  const { lessons, profile, games } = saved;
  const begun = course.some(({ id }) => lessons.some((row) => row.lessonId === id));
  const done = new Set(lessons.filter((row) => row.completed).map((row) => row.lessonId));
  return {
    lesson: (begun && course.find(({ id }) => !done.has(id))) || null,
    rating: profile.solved + profile.failed > 0 ? Math.round(profile.rating) : null,
    game: games[0] ?? null,
  };
}

export function countOf(items: ContinueItems): number {
  return Object.values(items).filter((item) => item !== null).length;
}

const SCORES: Record<string, string> = { '1-0': '1–0', '0-1': '0–1', '1/2-1/2': '½–½' };

/** The result of a game as it is printed; nothing for a game without one. */
export function scoreText(result: string): string {
  return SCORES[result] ?? '';
}

// How many things there were to go on with, for the next visit. The database answers only
// once the page is on screen; this is read before (see HomePage.astro), so that the page can
// keep the place free and nothing moves when the answer comes.
export const COUNT_KEY = 'cl.home.v1';

export function rememberCount(count: number): void {
  try {
    if (count > 0) localStorage.setItem(COUNT_KEY, String(count));
    else localStorage.removeItem(COUNT_KEY);
  } catch {
    // Storage is blocked or full: the next visit has no place kept free.
  }
}
