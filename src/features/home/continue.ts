// What the home page offers a learner who comes back, from what is saved in the browser.
import { nextLesson, type CourseLesson, type NextLesson } from '@/lib/nextLesson';
import { rankOf, type Rank } from '@/lib/ranks';
import type { LessonProgress, PuzzleProfile, StoredGame } from '@/storage';

/** What the home page knows of a lesson; the title is ready to be shown. */
export interface HomeLesson extends CourseLesson {
  title: string;
}

export interface SavedWork {
  lessons: LessonProgress[];
  profile: PuzzleProfile;
  /** Newest first, as `db.games.list()` gives them. */
  games: StoredGame[];
  /** The level of the game against the computer that is not finished; null without one. */
  inPlay: number | null;
  /** The learner has said that the rules are known. */
  rulesSkipped: boolean;
  /** How many of the learner's own mistakes there are to solve today. */
  mistakes?: number;
  /** On how many days the puzzle of the day was solved. */
  days?: number;
}

/** Each is null when there is nothing of its kind to go on with. */
export interface ContinueItems {
  lesson: NextLesson<HomeLesson> | null;
  /**
   * The puzzle rating, as a whole number, the rank, by how many are solved, and how many of the
   * learner's own mistakes wait: they go before the other puzzles.
   */
  puzzles: { rating: number; rank: Rank; mistakes: number } | null;
  /** The level of the game to be played on. It comes in the place of the last finished one. */
  inPlay: number | null;
  game: StoredGame | null;
}

/** `course` is every lesson on the site, in teaching order. */
export function continueFrom(course: HomeLesson[], saved: SavedWork): ContinueItems {
  const { lessons, profile, games, inPlay, rulesSkipped, mistakes = 0, days = 0 } = saved;
  const stage = stageOf(course, lessons, rulesSkipped);
  // Whoever has only solved the puzzles of the days finds the next one on this page: there is nothing else
  // to go on with, and a list of it would only push that puzzle down.
  const others = Math.max(0, profile.solved - days) + profile.failed + profile.bestStreak;
  return {
    lesson: stage === 'begun' ? nextLesson(course, lessons, rulesSkipped) : null,
    puzzles:
      others + mistakes > 0
        ? { rating: Math.round(profile.rating), rank: rankOf(profile.solved).rank, mistakes }
        : null,
    inPlay,
    game: inPlay === null ? (games[0] ?? null) : null,
  };
}

/** Decides where the first button of the page leads: `new` to the first lesson, `begun` to
    the next one, `done` to the puzzles. */
export type CourseStage = 'new' | 'begun' | 'done';

export function stageOf(
  course: HomeLesson[],
  lessons: LessonProgress[],
  rulesSkipped: boolean,
): CourseStage {
  const isBegun =
    rulesSkipped || course.some(({ id }) => lessons.some((row) => row.lessonId === id));
  if (!isBegun) return 'new';
  return nextLesson(course, lessons, rulesSkipped) ? 'begun' : 'done';
}

/**
 * The lesson that "I can already play" leads to: the next one after the rules, or the first of
 * them when they are all behind the learner. It is offered as long as the course goes on with
 * a lesson on the rules, to who has begun them too; null when it is not.
 */
export function lessonPastRules(
  course: HomeLesson[],
  lessons: LessonProgress[],
  rulesSkipped: boolean,
): string | null {
  if (nextLesson(course, lessons, rulesSkipped)?.lesson.level !== 0) return null;
  const past = nextLesson(course, lessons, true)?.lesson ?? course.find(({ level }) => level > 0);
  return past?.id ?? null;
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

/** The rules are skipped: the next visit begins with the first lesson after them. */
export function rememberRulesSkipped(lesson: string): void {
  // The lesson to go on with is one of the things, and was not there for a new visitor.
  let count = 1;
  try {
    const note = JSON.parse(localStorage.getItem(HOME_KEY) ?? '{}') as Partial<HomeMemory>;
    count = note.stage === 'begun' ? (note.count ?? 1) : Math.min((note.count ?? 0) + 1, 3);
  } catch {
    // Storage is blocked, or the note is damaged.
  }
  rememberHome({ count, stage: 'begun', lesson });
}

/** The link that leads a learner who has begun the course to the next lesson. */
export const NEXT_LINK_ID = 'home-next-lesson';
