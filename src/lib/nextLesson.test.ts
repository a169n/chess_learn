import { expect, test } from 'vitest';
import { nextLesson } from './nextLesson';

const COURSE = ['one', 'two', 'three', 'four'].map((id) => ({ id }));
const row = (lessonId: string, completed: boolean, updatedAt = 1) => ({
  lessonId,
  completed,
  updatedAt,
  stepIndex: 1,
  mistakes: 0,
});
const next = (...rows: ReturnType<typeof row>[]) => {
  const found = nextLesson(COURSE, rows);
  return found && [found.lesson.id, found.isBegun];
};

test('a new learner begins with the first lesson', () => {
  expect(next()).toEqual(['one', false]);
  expect(next(row('gone', true))).toEqual(['one', false]);
});

test('a lesson that was begun is gone on with, wherever it stands', () => {
  expect(next(row('three', false))).toEqual(['three', true]);
  expect(next(row('three', false, 5), row('two', false, 9), row('one', true, 20))).toEqual([
    'two',
    true,
  ]);
});

test('else the one after the lesson that was finished last', () => {
  expect(next(row('two', true))).toEqual(['three', false]);
  expect(next(row('one', true, 9), row('three', true, 5))).toEqual(['two', false]);
  expect(next(row('two', true, 5), row('three', true, 9))).toEqual(['four', false]);
});

test('and at the end of the course the first that was left out', () => {
  expect(next(row('four', true, 9), row('one', true))).toEqual(['two', false]);
  expect(next(...COURSE.map(({ id }) => row(id, true)))).toBeNull();
});
