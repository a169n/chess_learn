import { describe, expect, test } from 'vitest';
import { restingPlace, scrollForStep } from './scroll';

describe('restingPlace', () => {
  test('keeps the title in view on a tall phone', () => {
    expect(restingPlace({ view: 844, title: 102, board: 146, boardHeight: 390 })).toBe(102);
  });

  test('begins with the board on a low one', () => {
    expect(restingPlace({ view: 664, title: 102, board: 146, boardHeight: 390 })).toBe(146);
  });
});

describe('scrollForStep', () => {
  const phone = { scroll: 0, view: 844, rest: 102 };

  test('stays where everything is in view', () => {
    expect(scrollForStep({ ...phone, need: 844 })).toBe(0);
    expect(scrollForStep({ ...phone, scroll: 60, need: 900 })).toBe(60);
  });

  test('goes to the one place where the most is in view, however much is missing', () => {
    expect(scrollForStep({ ...phone, need: 850 })).toBe(102);
    expect(scrollForStep({ ...phone, need: 2000 })).toBe(102);
  });

  test('comes back up to it from further down', () => {
    expect(scrollForStep({ ...phone, scroll: 400, need: 700 })).toBe(102);
  });
});
