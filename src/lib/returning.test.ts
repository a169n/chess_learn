import { describe, expect, test } from 'vitest';
import { isReturning } from './returning';

describe('isReturning', () => {
  const here = 'https://site.test/ru/analysis/';
  test.each([
    ['reload', '', true],
    ['back_forward', '', true],
    ['navigate', '', false],
    ['navigate', 'https://site.test/ru/puzzles/', false],
    // The language switch: the same page in the other language.
    ['navigate', 'https://site.test/en/analysis/?fen=x', true],
    ['navigate', 'https://other.test/en/analysis/', false],
    // A link on this page to this page: a new start.
    ['navigate', 'https://site.test/ru/analysis/', false],
    [undefined, 'not an address', false],
  ])('%s from "%s": %s', (type, referrer, expected) => {
    expect(isReturning(type, referrer, here)).toBe(expected);
  });
});
