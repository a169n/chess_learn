import { describe, expect, test } from 'vitest';
import { formatScore, moveAccuracy, scoreWinPercent, toWhite, winPercent } from './score';

describe('toWhite', () => {
  test('keeps the score when White is to move', () => {
    expect(toWhite({ type: 'cp', value: 30 }, 'w')).toEqual({ type: 'cp', value: 30 });
    expect(toWhite({ type: 'mate', value: -2 }, 'w')).toEqual({ type: 'mate', value: -2 });
  });

  test('turns the score around when Black is to move', () => {
    expect(toWhite({ type: 'cp', value: 30 }, 'b')).toEqual({ type: 'cp', value: -30 });
    expect(toWhite({ type: 'mate', value: 3 }, 'b')).toEqual({ type: 'mate', value: -3 });
    expect(toWhite({ type: 'mate', value: -1 }, 'b')).toEqual({ type: 'mate', value: 1 });
  });

  test('an equal score stays a plain zero for Black too', () => {
    // -0 is not equal to 0 for toEqual or Object.is, and it would print as "-0".
    expect(toWhite({ type: 'cp', value: 0 }, 'b')).toEqual({ type: 'cp', value: 0 });
  });
});

describe('winPercent', () => {
  test('an equal position is 50', () => {
    expect(winPercent(0)).toBe(50);
  });

  test('a pawn up is about 59', () => {
    expect(winPercent(100)).toBeCloseTo(59.1, 1);
  });

  test('is the mirror image for the other side', () => {
    expect(winPercent(-100)).toBeCloseTo(40.9, 1);
    expect(winPercent(300) + winPercent(-300)).toBeCloseTo(100, 10);
  });

  test('stops growing beyond ten pawns', () => {
    expect(winPercent(5000)).toBe(winPercent(1000));
    expect(winPercent(-5000)).toBe(winPercent(-1000));
    expect(winPercent(1000)).toBeCloseTo(97.54, 1);
    expect(winPercent(999)).toBeLessThan(winPercent(1000));
  });
});

describe('scoreWinPercent', () => {
  test('a mate for White is 100 and a mate for Black is 0', () => {
    expect(scoreWinPercent({ type: 'mate', value: 2 })).toBe(100);
    expect(scoreWinPercent({ type: 'mate', value: -1 })).toBe(0);
  });

  test('a centipawn score goes through winPercent', () => {
    expect(scoreWinPercent({ type: 'cp', value: 0 })).toBe(50);
    expect(scoreWinPercent({ type: 'cp', value: 100 })).toBeCloseTo(59.1, 1);
    expect(scoreWinPercent({ type: 'cp', value: -100 })).toBeCloseTo(40.9, 1);
  });

  test('"mate in 0" does not say for whom, so it counts for neither side', () => {
    expect(scoreWinPercent({ type: 'mate', value: 0 })).toBe(50);
  });
});

describe('moveAccuracy', () => {
  test('a move that loses nothing is 100', () => {
    expect(moveAccuracy(50, 50)).toBeCloseTo(100, 0);
    expect(moveAccuracy(50, 50)).toBe(100);
  });

  test('a move that improves the position is 100', () => {
    expect(moveAccuracy(40, 60)).toBe(100);
  });

  test('losing 20 points of win percentage is about 40', () => {
    expect(moveAccuracy(60, 40)).toBeCloseTo(40.0, 0);
  });

  test('falls as the loss grows and never goes below 0', () => {
    expect(moveAccuracy(50, 45)).toBeCloseTo(79.8, 1);
    expect(moveAccuracy(60, 50)).toBeGreaterThan(moveAccuracy(60, 40));
    expect(moveAccuracy(100, 0)).toBe(0);
  });
});

describe('formatScore', () => {
  test('writes pawns with one decimal and a plus for White', () => {
    expect(formatScore({ type: 'cp', value: 130 })).toBe('+1.3');
    expect(formatScore({ type: 'cp', value: -40 })).toBe('-0.4');
    expect(formatScore({ type: 'cp', value: 2500 })).toBe('+25.0');
  });

  test('an equal score has no sign', () => {
    expect(formatScore({ type: 'cp', value: 0 })).toBe('0.0');
    expect(formatScore({ type: 'cp', value: 4 })).toBe('0.0');
    expect(formatScore({ type: 'cp', value: -4 })).toBe('0.0');
  });

  test('rounds half a tenth away from zero for both sides alike', () => {
    expect(formatScore({ type: 'cp', value: 5 })).toBe('+0.1');
    expect(formatScore({ type: 'cp', value: -5 })).toBe('-0.1');
    expect(formatScore({ type: 'cp', value: 35 })).toBe('+0.4');
    expect(formatScore({ type: 'cp', value: -35 })).toBe('-0.4');
  });

  test('writes mates as M and the number of moves', () => {
    expect(formatScore({ type: 'mate', value: 3 })).toBe('M3');
    expect(formatScore({ type: 'mate', value: -2 })).toBe('-M2');
  });
});
