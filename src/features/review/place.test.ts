import { beforeEach, expect, test } from 'vitest';
import { savedPlace, savePlace } from './place';

beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', '/en/review/?game=a');
});

const START = { ply: 0 };

test('a reload and the Back button find the place', () => {
  expect(savedPlace('a', 10, false)).toEqual(START);
  savePlace('a', { ply: 6 });
  expect(savedPlace('a', 10, false)).toEqual({ ply: 6 });
  // Another review of the game may be shorter.
  expect(savedPlace('a', 5, false)).toEqual(START);
});

test('so does the other language, which is another page', () => {
  savePlace('a', { ply: 6 });
  window.history.replaceState(null, '', '/ru/review/?game=a');
  expect(savedPlace('a', 10, true)).toEqual({ ply: 6 });
  expect(savedPlace('b', 10, true)).toEqual(START);
  // Whoever chooses the game anew begins at its start.
  expect(savedPlace('a', 10, false)).toEqual(START);
});

test('a link may name the move; where the report was left goes before it', () => {
  window.history.replaceState(null, '', '/en/review/?game=a&ply=7');
  expect(savedPlace('a', 10, false)).toEqual({ ply: 7 });
  expect(savedPlace('a', 5, false)).toEqual(START);
  savePlace('a', { ply: 2 });
  expect(savedPlace('a', 10, false)).toEqual({ ply: 2 });
  // The other language is another page with the same address.
  window.history.replaceState(null, '', '/ru/review/?game=a&ply=7');
  expect(savedPlace('a', 10, true)).toEqual({ ply: 2 });
  for (const ply of ['', '-1', 'x', '1.5']) {
    window.history.replaceState(null, '', `/en/review/?game=c&ply=${ply}`);
    expect(savedPlace('c', 10, false)).toEqual(START);
  }
});

test('the side at the bottom is kept with it', () => {
  savePlace('a', { ply: 6, bottom: 'w' });
  savePlace('a', { ply: 6, bottom: 'b' });
  expect(savedPlace('a', 10, false)).toEqual({ ply: 6, bottom: 'b' });
  expect(savedPlace('a', 5, false)).toEqual({ ply: 0, bottom: 'b' });
  window.history.replaceState(null, '', '/ru/review/?game=a');
  expect(savedPlace('a', 10, true)).toEqual({ ply: 6, bottom: 'b' });
});

test('anything else in storage is the start of the game', () => {
  for (const state of [{ ply: 'x' }, { ply: -1 }, { bottom: 'b' }, 'text']) {
    window.history.replaceState(state, '');
    expect(savedPlace('a', 10, false)).toEqual(START);
  }
  window.history.replaceState({ ply: 2, bottom: 'up' }, '');
  expect(savedPlace('a', 10, false)).toEqual({ ply: 2 });
});
