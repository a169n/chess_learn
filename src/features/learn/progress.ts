// What the learner has done of the course: saving a lesson, and what the course map says of it.
import { nextLesson, type NextLesson } from '@/lib/nextLesson';
import { db, type LessonProgress } from '@/storage';
import type { SavedLesson } from './player';

let saving: Promise<void> = Promise.resolve();

/**
 * Saves where the learner is in a lesson. Saves are made one after the other. The row is
 * read first: when the lesson was finished in another tab, or is further on there, this page
 * is out of date and leaves the row alone. (Only a lesson that is done can be begun again,
 * and it stays `completed` then: a lesson that is not done never goes back by itself.)
 */
export function saveLesson(lessonId: string, now: SavedLesson): Promise<void> {
  saving = saving.then(async () => {
    const there = now.completed ? undefined : await db.lessons.get(lessonId);
    if (there && (there.completed || there.stepIndex > now.stepIndex)) return;
    await db.lessons.put({ lessonId, ...now, updatedAt: Date.now() });
  });
  return saving;
}

/** What the course map says about a lesson. `step` is the one the learner is on, from 1. */
export type LessonStatus = { kind: 'new' } | { kind: 'started'; step: number } | { kind: 'done' };

export function statusOf(saved: LessonProgress | undefined, steps: number): LessonStatus {
  if (!saved) return { kind: 'new' };
  if (saved.completed) return { kind: 'done' };
  return { kind: 'started', step: Math.min(saved.stepIndex + 1, steps) };
}

export interface CourseProgress<T> {
  /** How many lessons are done. */
  done: number;
  /** Whether the learner has begun any lesson. */
  begun: boolean;
  /** The lesson to go on with; null when all are done. */
  next: NextLesson<T> | null;
}

/** How far the learner is in these lessons, which come in teaching order. */
export function courseProgress<T extends { id: string }>(
  lessons: T[],
  saved: LessonProgress[],
): CourseProgress<T> {
  const rows = new Map(saved.map((row) => [row.lessonId, row]));
  const isDone = ({ id }: T) => rows.get(id)?.completed === true;
  return {
    done: lessons.filter(isDone).length,
    begun: lessons.some(({ id }) => rows.has(id)),
    next: nextLesson(lessons, saved),
  };
}
