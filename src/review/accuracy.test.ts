// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { gameAccuracy } from './accuracy';

// The expected numbers were worked out apart from the code, from the formulas of the design.
describe('gameAccuracy', () => {
  test('one move each: the accuracy of that move', () => {
    const { w, b } = gameAccuracy([50, 40, 45], 'w');
    expect(w).toBeCloseTo(63.5798, 4); // a loss of 10
    expect(b).toBeCloseTo(79.8153, 4); // a loss of 5
  });

  test('the mean of the volatility-weighted mean and the harmonic mean', () => {
    // White loses 10 (weight 5) and 20 (weight 10): weighted 47.8712, harmonic 49.1187.
    const { w, b } = gameAccuracy([50, 40, 40, 20, 20], 'w');
    expect(w).toBeCloseTo(48.4949, 4);
    expect(b).toBe(100);
  });

  test('a longer game uses a longer window', () => {
    // 40 plies: windows of 4 positions. Black loses 40 once, White loses nothing but the
    // same 40 later, so each side has one bad move among 20.
    const wins = [...Array(20).fill(50), ...Array(10).fill(90), ...Array(11).fill(40)];
    const { w, b } = gameAccuracy(wins, 'w');
    expect(w).toBeCloseTo(100, 4);
    expect(b).toBeCloseTo(79.7825, 4);
  });

  test('Black may move first', () => {
    const { w, b } = gameAccuracy([50, 60, 40], 'b');
    expect(b).toBeCloseTo(63.5798, 4);
    expect(w).toBeCloseTo(40.0168, 4);
  });

  test('moves that throw everything away give a number near 0, not a division by 0', () => {
    expect(gameAccuracy([100, 0, 100, 0], 'w')).toEqual({ w: 0.5, b: 0.5 });
  });

  test('a side without moves has 100', () => {
    expect(gameAccuracy([50], 'w')).toEqual({ w: 100, b: 100 });
    expect(gameAccuracy([50, 40], 'w').b).toBe(100);
  });
});
