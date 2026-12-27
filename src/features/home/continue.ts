// What the home page offers a learner who comes back, from what is saved in the browser.
import { nextLesson, type NextLesson } from '@/lib/nextLesson';
import { rankOf, type Rank } from '@/lib/ranks';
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
  /** The level of the game against the computer that is not finished; null without one. */
  inPlay: number | null;
}

/** Each is null when there is nothing of its kind to go on with. */
export interface ContinueItems {
  lesson: NextLesson<HomeLesson> | null;
  /** The puzzle rating, as a whole number, and the rank, by how many are solved. */
  puzzles: { rating: number; rank: Rank } | null;
  /** The level of the game to be played on. It comes in the place of the last finished one. */
  inPlay: number | null;
  game: StoredGame | null;
}

/** `course` is every lesson on the site, in teaching order. */
export function continueFrom(course: HomeLesson[], saved: SavedWork): ContinueItems {
  const { lessons, profile, games, inPlay } = saved;
  return {
    lesson: stageOf(course, lessons) === 'begun' ? nextLesson(course, lessons) : null,
    puzzles:
      profile.solved + profile.failed > 0
        ? { rating: Math.round(profile.rating), rank: rankOf(profile.solved).rank }
        : null,
    inPlay,
    game: inPlay === null ? (games[0] ?? null) : null,
  };
}

/** Decides where the first button of the page leads: `new` to the first lesson, `begun` to
    the next one, `done` to the puzzles. */
export type CourseStage = 'new' | 'begun' | 'done';

export function stageOf(course: HomeLesson[], lessons: LessonProgress[]): CourseStage {
  const isBegun = course.some(({ id }) => lessons.some((row) => row.lessonId === id));
  if (!isBegun) return 'new';
  return nextLesson(course, lessons) ? 'begun' : 'done';
}

export function countOf(items: ContinueItems): number {
  return Object.values(items).filter((item) => item !== null).length;
}

const SCORES: Record<string, string> = { '1-0': '1–0', '0-1': '0–1', '1/2-1/2': '½–½' };

/** The result of a game as it is printed; nothing for a game without one. */
export function scoreText(result: string): string {
  return SCORES[result] ?? '';
}

// What the page showed, for the next visit. The database answers only once the page is on
// screen; this is read before (see HomePage.astro), so that the page can keep the place for
// the list free and show the right button, and nothing changes when the answer comes.
export const HOME_KEY = 'cl.home.v1';

export interface HomeMemory {
  /** How many things there were to go on with. */
  count: number;
  stage: CourseStage;
  /** The id of the next lesson, when there is one. */
  lesson: string | null;
}

export function rememberHome(memory: HomeMemory): void {
  try {
    const isNew = memory.count === 0 && memory.stage === 'new';
    if (isNew) localStorage.removeItem(HOME_KEY);
    else localStorage.setItem(HOME_KEY, JSON.stringify(memory));
  } catch {
    // Storage is blocked or full: the next visit starts like the first.
  }
}

/** The link that leads a learner who has begun the course to the next lesson. */
export const NEXT_LINK_ID = 'home-next-lesson';
