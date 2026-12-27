import { describe, expect, test } from 'vitest';
import { scrollForStep } from './scroll';

// A phone: 844 px of window, the layout 146 px down the page.
const phone = { scroll: 0, view: 844, limit: 146 };

describe('scrollForStep', () => {
  test('stays where everything is in view', () => {
    expect(scrollForStep({ ...phone, need: 700 })).toBe(0);
    expect(scrollForStep({ ...phone, scroll: 100, need: 900 })).toBe(100);
  });

  test('goes down as far as the text needs', () => {
    expect(scrollForStep({ ...phone, need: 900 })).toBe(56);
  });

  test('never scrolls the top of the board away', () => {
    expect(scrollForStep({ ...phone, need: 2000 })).toBe(146);
  });

  test('comes back up to the board from further down', () => {
    expect(scrollForStep({ ...phone, scroll: 400, need: 700 })).toBe(146);
  });
});
