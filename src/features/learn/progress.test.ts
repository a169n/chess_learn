import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '@/storage';
import { courseProgress, saveLesson, statusOf } from './progress';

const row = (lessonId: string, stepIndex: number, completed = false) => ({
  lessonId,
  stepIndex,
  completed,
  mistakes: 0,
  updatedAt: 1,
});
const lessons = [
  { id: 'one', steps: 5 },
  { id: 'two', steps: 9 },
  { id: 'three', steps: 7 },
];

beforeEach(() => db.clear());

describe('saveLesson', () => {
  test('keeps the step, the mistakes and the time', async () => {
    const before = Date.now();
    await saveLesson('one', { stepIndex: 2, completed: false, mistakes: 1 });
    const saved = await db.lessons.get('one');
    expect(saved).toMatchObject({ lessonId: 'one', stepIndex: 2, completed: false, mistakes: 1 });
    expect(saved?.updatedAt).toBeGreaterThanOrEqual(before);
  });

  test('what is saved last stays, however fast one follows the other', async () => {
    await Promise.all(
      [1, 2, 3, 4].map((stepIndex) =>
        saveLesson('one', { stepIndex, completed: false, mistakes: 0 }),
      ),
    );
    expect((await db.lessons.get('one'))?.stepIndex).toBe(4);
  });

  test('a page that is out of date leaves a lesson alone that was finished elsewhere', async () => {
    await saveLesson('one', { stepIndex: 5, completed: true, mistakes: 0 });
    await saveLesson('one', { stepIndex: 2, completed: false, mistakes: 3 });
    expect(await db.lessons.get('one')).toMatchObject({
      stepIndex: 5,
      completed: true,
      mistakes: 0,
    });
  });

  test('nor does it take a lesson back that is further on elsewhere', async () => {
    await saveLesson('one', { stepIndex: 4, completed: false, mistakes: 1 });
    await saveLesson('one', { stepIndex: 2, completed: false, mistakes: 0 });
    expect(await db.lessons.get('one')).toMatchObject({ stepIndex: 4, mistakes: 1 });
  });

  test('a finished lesson that is taken again begins again', async () => {
    await saveLesson('one', { stepIndex: 5, completed: true, mistakes: 3 });
    await saveLesson('one', { stepIndex: 1, completed: true, mistakes: 0 });
    expect(await db.lessons.get('one')).toMatchObject({
      stepIndex: 1,
      completed: true,
      mistakes: 0,
    });
  });
});

describe('statusOf', () => {
  test('not started, in progress, done', () => {
    expect(statusOf(undefined, 5)).toEqual({ kind: 'new' });
    expect(statusOf(row('one', 2), 5)).toEqual({ kind: 'started', step: 3 });
    expect(statusOf(row('one', 5, true), 5)).toEqual({ kind: 'done' });
    // Taken again: it stays done.
    expect(statusOf(row('one', 1, true), 5)).toEqual({ kind: 'done' });
  });

  test('never names a step the lesson does not have', () => {
    expect(statusOf(row('one', 8), 5)).toEqual({ kind: 'started', step: 5 });
  });
});

describe('courseProgress', () => {
  test('begins with the first lesson', () => {
    expect(courseProgress(lessons, [])).toEqual({
      done: 0,
      begun: false,
      next: { lesson: lessons[0], isBegun: false },
    });
  });

  test('goes on with the lesson that was begun', () => {
    const rows = [row('one', 5, true), row('three', 2)];
    expect(courseProgress(lessons, rows)).toEqual({
      done: 1,
      begun: true,
      next: { lesson: lessons[2], isBegun: true },
    });
  });

  test('has nothing to go on with when every lesson is done', () => {
    const rows = lessons.map(({ id, steps }) => row(id, steps, true));
    expect(courseProgress(lessons, rows)).toEqual({ done: 3, begun: true, next: null });
  });

  test('leaves out lessons the course does not have', () => {
    expect(courseProgress(lessons, [row('gone', 5, true)])).toMatchObject({
      done: 0,
      begun: false,
    });
  });
});
