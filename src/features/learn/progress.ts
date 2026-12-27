// What the learner has done of the course: saving a lesson, and what the course map says of it.
import { courseOf, nextLesson, type CourseLesson, type NextLesson } from '@/lib/nextLesson';
import { db, type LessonProgress } from '@/storage';
import type { SavedLesson } from './player';

let saving: Promise<void> = Promise.resolve();

/**
 * Saves where the learner is in a lesson. Saves are made one after the other. The row is
 * read first: when the lesson was finished in another tab, or is further on there, this page
 * is out of date and leaves the row alone. (Only a lesson that is done or skipped can be
 * begun again, and the first stays `completed` then: any other never goes back by itself.)
 */
export function saveLesson(lessonId: string, now: SavedLesson): Promise<void> {
  saving = saving.then(async () => {
    const there = now.completed ? undefined : await db.lessons.get(lessonId);
    const isFurtherOn = there && there.stepIndex > now.stepIndex && !there.skipped;
    if (there?.completed || isFurtherOn) return;
    await db.lessons.put({ lessonId, ...now, updatedAt: Date.now() });
  });
  return saving;
}

/**
 * Marks a lesson as skipped, unless it is done. Where the learner was in it is kept, and
 * whatever is done in it later takes the mark off again (`saveLesson`).
 */
export function skipLesson(lessonId: string): Promise<void> {
  saving = saving.then(async () => {
    const there = await db.lessons.get(lessonId);
    if (there?.completed) return;
    const start = { lessonId, stepIndex: 0, completed: false, mistakes: 0 };
    await db.lessons.put({ ...start, ...there, skipped: true, updatedAt: Date.now() });
  });
  return saving;
}

/** What the course map says about a lesson. `step` is the one the learner is on, from 1. */
export type LessonStatus =
  { kind: 'new' } | { kind: 'started'; step: number } | { kind: 'done' } | { kind: 'skipped' };

/**
 * `isPassedOver`: the lesson is one of the rules, and those are skipped. What was done in it
 * is still shown.
 */
export function statusOf(
  saved: LessonProgress | undefined,
  steps: number,
  isPassedOver = false,
): LessonStatus {
  if (saved?.completed) return { kind: 'done' };
  if (saved?.skipped) return { kind: 'skipped' };
  if (!saved) return { kind: isPassedOver ? 'skipped' : 'new' };
  return { kind: 'started', step: Math.min(saved.stepIndex + 1, steps) };
}

export interface CourseProgress<T> {
  /** How many lessons are done, of how many: of those after the rules when these are skipped. */
  done: number;
  all: number;
  /** Whether the learner has begun any lesson. */
  begun: boolean;
  /** The lesson to go on with; null when none is left. */
  next: NextLesson<T> | null;
}

/** How far the learner is in these lessons, which come in teaching order. */
export function courseProgress<T extends CourseLesson>(
  lessons: T[],
  saved: LessonProgress[],
  rulesSkipped: boolean,
): CourseProgress<T> {
  const rows = new Map(saved.map((row) => [row.lessonId, row]));
  const course = courseOf(lessons, rulesSkipped);
  const isDone = ({ id }: T) => rows.get(id)?.completed === true;
  return {
    done: course.filter(isDone).length,
    all: course.length,
    begun: course.some(({ id }) => rows.has(id)),
    next: nextLesson(lessons, saved, rulesSkipped),
  };
}
