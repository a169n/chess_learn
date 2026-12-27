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

/**
 * The lesson to go on with: the one that was begun last and is not done; else the first that
 * is not done after the one that was finished last; else the first that is not done at all.
 * The course is open: nobody has to begin it at the first lesson. `course` is in teaching
 * order. null when all are done.
 */
export function nextLesson<T extends { id: string }>(
  course: T[],
  saved: LessonProgress[],
): NextLesson<T> | null {
  const placeOf = new Map(course.map(({ id }, place) => [id, place]));
  const rows = saved
    .filter(({ lessonId }) => placeOf.has(lessonId))
    // Of two at the same time the later one in the course counts.
    .sort((a, b) => placeOf.get(a.lessonId)! - placeOf.get(b.lessonId)!);
  const begun = newest(rows.filter((row) => !row.completed));
  if (begun) return { lesson: course[placeOf.get(begun.lessonId)!], isBegun: true };

  const last = newest(rows);
  const from = last ? placeOf.get(last.lessonId)! + 1 : 0;
  const done = new Set(rows.map(({ lessonId }) => lessonId));
  const lesson = [...course.slice(from), ...course].find(({ id }) => !done.has(id));
  return lesson ? { lesson, isBegun: false } : null;
}
