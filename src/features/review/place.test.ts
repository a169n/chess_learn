import { beforeEach, expect, test } from 'vitest';
import { savedPlace, savePlace } from './place';

beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', '/en/review/?game=a');
});

test('a reload and the Back button find the place', () => {
  expect(savedPlace('a', 10, false)).toBe(0);
  savePlace('a', 6);
  expect(savedPlace('a', 10, false)).toBe(6);
  // Another review of the game may be shorter.
  expect(savedPlace('a', 5, false)).toBe(0);
});

test('so does the other language, which is another page', () => {
  savePlace('a', 6);
  window.history.replaceState(null, '', '/ru/review/?game=a');
  expect(savedPlace('a', 10, true)).toBe(6);
  expect(savedPlace('b', 10, true)).toBe(0);
  // Whoever chooses the game anew begins at its start.
  expect(savedPlace('a', 10, false)).toBe(0);
});
