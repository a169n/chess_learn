import { expect, test } from 'vitest';
import { countAt, fillAt, fillFrames, flameDoes, flameSize, signed } from './figures';

test('a number counts up or down, faster at first, and arrives', () => {
  expect([0, 0.25, 0.5, 1].map((part) => countAt(800, 816, part))).toEqual([800, 809, 814, 816]);
  expect([0, 0.25, 0.5, 1].map((part) => countAt(816, 800, part))).toEqual([816, 807, 802, 800]);
  expect(countAt(800, 816, 7)).toBe(816);
  expect(countAt(800, 816, -1)).toBe(800);
});

test('signed', () => {
  expect([16, 0, -3].map(signed)).toEqual(['+16', '0', '\u22123']);
});

test('the flame lights, grows at 3, 5 and 10, and goes out', () => {
  expect(flameDoes(0, 1)).toBe('lights');
  expect(flameDoes(1, 2)).toBe('burns');
  for (const streak of [3, 5, 10]) {
    expect(flameDoes(streak - 1, streak)).toBe('grows');
    expect(flameSize(streak)).toBeGreaterThan(flameSize(streak - 1));
  }
  expect(flameDoes(7, 0)).toBe('dies');
  expect(flameDoes(4, 4)).toBeNull();
  // Another tab: nothing to celebrate and nothing to mourn.
  expect(flameDoes(4, 2)).toBeNull();
});

test('the bar fills, and at a new level it is full before it is empty', () => {
  expect(fillAt(0)).toBe('translateX(-100%)');
  expect(fillAt(0.2)).toBe('translateX(-80%)');
  expect(fillFrames({ level: 1, part: 0.2 }, { level: 1, part: 0.4 })).toEqual([
    { transform: fillAt(0.2) },
    { transform: fillAt(0.4) },
  ]);
  const up = fillFrames({ level: 1, part: 0.8 }, { level: 2, part: 0 });
  expect(up[0].transform).toBe(fillAt(0.8));
  expect(up[1].transform).toBe(fillAt(1));
  // It jumps back while it cannot be seen.
  const jump = up.findIndex(({ transform }) => transform === fillAt(0));
  expect([up[jump - 1].opacity, up[jump].opacity]).toEqual([0, 0]);
  expect(up.at(-1)).toEqual({ transform: fillAt(0), opacity: 1, offset: 1 });
});
