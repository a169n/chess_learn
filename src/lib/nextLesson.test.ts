import { describe, expect, test } from 'vitest';
import { nextLesson } from './nextLesson';

const COURSE = ['one', 'two', 'three', 'four'].map((id) => ({ id, level: 1 as const }));
const row = (lessonId: string, completed: boolean, updatedAt = 1) => ({
  lessonId,
  completed,
  updatedAt,
  stepIndex: 1,
  mistakes: 0,
});
const next = (...rows: ReturnType<typeof row>[]) => {
  const found = nextLesson(COURSE, rows, false);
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

describe('a lesson that was skipped', () => {
  const skipped = (lessonId: string, updatedAt = 1) => ({
    ...row(lessonId, false, updatedAt),
    skipped: true as const,
  });

  test('is behind the learner, though it was begun', () => {
    expect(next(skipped('one'))).toEqual(['two', false]);
    expect(next(row('one', true, 1), skipped('two', 2))).toEqual(['three', false]);
    expect(next(row('three', false, 1), skipped('two', 2))).toEqual(['three', true]);
  });

  test('is not come back to when the others are done', () => {
    expect(next(skipped('one'), row('four', true, 9))).toEqual(['two', false]);
    expect(
      next(skipped('one'), row('two', true), row('three', true), row('four', true)),
    ).toBeNull();
  });
});

describe('the rules are skipped', () => {
  const course = [
    { id: 'board', level: 0 as const },
    { id: 'rook', level: 0 as const },
    { id: 'fork', level: 1 as const },
    { id: 'pin', level: 1 as const },
  ];
  const from = (rulesSkipped: boolean, ...rows: ReturnType<typeof row>[]) =>
    nextLesson(course, rows, rulesSkipped)?.lesson.id ?? null;

  test('it goes on from the first lesson after them that is not done', () => {
    expect(from(true)).toBe('fork');
    expect(from(true, row('fork', true))).toBe('pin');
    expect(from(false)).toBe('board');
  });

  test('a lesson of the rules that was begun or done does not call back', () => {
    expect(from(true, row('rook', false, 9))).toBe('fork');
    expect(from(true, row('board', true, 9), row('fork', true, 1))).toBe('pin');
    // And it does again once the rules are brought back.
    expect(from(false, row('rook', false, 9), row('fork', true, 20))).toBe('rook');
  });

  test('with the rest done there is nothing to go on with', () => {
    expect(from(true, row('fork', true), row('pin', true))).toBeNull();
    expect(from(false, row('fork', true), row('pin', true))).toBe('board');
  });
});
