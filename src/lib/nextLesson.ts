// Where "Continue" leads: the home page and the course map ask the same question.
import type { LessonProgress } from '@/storage';

export interface NextLesson<T> {
  lesson: T;
  /** The learner has begun this very lesson. */
  isBegun: boolean;
}

const newest = (rows: LessonProgress[]) =>
  rows.reduce<LessonProgress | null>(
    (best, row) => (best && best.updatedAt > row.updatedAt ? best : row),
    null,
  );

/** A lesson with its level: 0 for the rules of the game. */
export interface CourseLesson {
  id: string;
  level: 0 | 1;
}

/** The part of the course a learner goes through: without the rules when those are skipped. */
export function courseOf<T extends CourseLesson>(course: T[], rulesSkipped: boolean): T[] {
  return rulesSkipped ? course.filter(({ level }) => level > 0) : course;
}

/**
 * The lesson to go on with: the one that was begun last and is not done; else the first that
 * is not done after the one that was finished last; else the first that is not done at all.
 * The course is open: nobody has to begin it at the first lesson. `course` is in teaching
 * order. With `rulesSkipped` only the lessons after the rules count. A lesson that was skipped
 * is behind the learner like one that is done. null when nothing is left.
 */
export function nextLesson<T extends CourseLesson>(
  course: T[],
  saved: LessonProgress[],
  rulesSkipped: boolean,
): NextLesson<T> | null {
  const lessons = courseOf(course, rulesSkipped);
  const placeOf = new Map(lessons.map(({ id }, place) => [id, place]));
  const rows = saved
    .filter(({ lessonId }) => placeOf.has(lessonId))
    // Of two at the same time the later one in the course counts.
    .sort((a, b) => placeOf.get(a.lessonId)! - placeOf.get(b.lessonId)!);
  const begun = newest(rows.filter((row) => !row.completed && !row.skipped));
  if (begun) return { lesson: lessons[placeOf.get(begun.lessonId)!], isBegun: true };

  const last = newest(rows);
  const from = last ? placeOf.get(last.lessonId)! + 1 : 0;
  const behind = new Set(rows.map(({ lessonId }) => lessonId));
  const lesson = [...lessons.slice(from), ...lessons].find(({ id }) => !behind.has(id));
  return lesson ? { lesson, isBegun: false } : null;
}
