import { describe, expect, test } from 'vitest';
import { isOpenings, sectionOf } from './nav';

describe('sectionOf', () => {
  test('the page of a section belongs to that section', () => {
    expect(sectionOf('learn')).toBe('learn');
    expect(sectionOf('analysis')).toBe('analysis');
  });

  test('a page below a section belongs to it too', () => {
    expect(sectionOf('learn/the-rook')).toBe('learn');
  });

  test('slashes around the path do not matter', () => {
    expect(sectionOf('/puzzles/')).toBe('puzzles');
    expect(sectionOf('review/')).toBe('review');
  });

  test('the home page and pages outside the sections belong to none', () => {
    expect(sectionOf('')).toBeNull();
    expect(sectionOf('/')).toBeNull();
    expect(sectionOf('settings')).toBeNull();
    expect(sectionOf('about')).toBeNull();
    expect(sectionOf('dev/ui')).toBeNull();
  });

  test('a path that only looks like a section belongs to none', () => {
    expect(sectionOf('learning')).toBeNull();
    expect(sectionOf('dev/learn')).toBeNull();
    expect(sectionOf('Play')).toBeNull();
  });
});

test('the openings are a part of the site of their own', () => {
  expect(isOpenings('openings')).toBe(true);
  expect(isOpenings('/openings/italian-game/')).toBe(true);
  expect(isOpenings('learn')).toBe(false);
  expect(sectionOf('openings')).toBeNull();
});
