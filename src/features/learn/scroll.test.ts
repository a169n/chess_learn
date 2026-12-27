import { describe, expect, test } from 'vitest';
import { restingPlace, scrollForStep, scrollToShow } from './scroll';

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

describe('scrollToShow', () => {
  // A window with room for 500 px above the buttons.
  const at = { scroll: 200, room: 500 };

  test('stays where the answers are in view', () => {
    expect(scrollToShow({ ...at, top: 400, bottom: 700 })).toBe(200);
  });

  test('goes down as far as the last answer needs, and no further', () => {
    expect(scrollToShow({ ...at, top: 500, bottom: 760 })).toBe(260);
  });

  test('never goes up', () => {
    expect(scrollToShow({ ...at, scroll: 450, top: 400, bottom: 700 })).toBe(450);
  });

  test('begins with the first one where not all of them fit', () => {
    expect(scrollToShow({ ...at, top: 500, bottom: 1200 })).toBe(500);
  });
});
