import { expect, it } from 'vitest';
import { COMES_IN, comesAt, splinters } from './onBoard';

it('the pieces stand within 0.35 s, the last one at the lower right', () => {
  const all = Array.from({ length: 64 }, (_, place) => comesAt(place % 8, Math.floor(place / 8)));
  expect(comesAt(0, 0)).toBe(0);
  expect(Math.max(...all)).toBe(comesAt(7, 7));
  expect(comesAt(7, 7) + COMES_IN).toBeLessThan(350);
});

it('a finished puzzle sends six splinters all round, none further than a square and a half', () => {
  for (const chance of [0, 0.5, 0.999]) {
    const all = splinters(() => chance);
    expect(all).toHaveLength(6);
    for (const { x, y } of all) expect(Math.hypot(x, y)).toBeLessThan(1.5);
    // They take different ways: together they come to nothing.
    expect(Math.abs(all.reduce((sum, { x }) => sum + x, 0))).toBeLessThan(0.01);
    expect(Math.abs(all.reduce((sum, { y }) => sum + y, 0))).toBeLessThan(0.01);
  }
});
