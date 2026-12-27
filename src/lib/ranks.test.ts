// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { rankAtLevel, rankImage, rankOf, RANKS, rankStart } from './ranks';

describe('the ranks', () => {
  test.each([
    [0, 'qulyn'],
    [4, 'qulyn'],
    [5, 'tai'],
    [49, 'tai'],
    [50, 'qunan'],
    [224, 'qunan'],
    [225, 'donen'],
    [525, 'besti'],
    [1499, 'besti'],
    [1500, 'tulpar'],
    [24_750, 'tulpar'],
    [Number.NaN, 'qulyn'],
  ])('%i solved puzzles: %s', (solved, rank) => {
    expect(rankOf(solved).rank).toBe(rank);
  });

  test('tai comes within the first dozen puzzles, and each rank takes longer than the last', () => {
    expect(rankStart('tai')).toBeLessThanOrEqual(12);
    const ways = RANKS.slice(1).map((rank, index) => rankStart(rank) - rankStart(RANKS[index]!));
    expect(ways).toEqual([...ways].sort((a, b) => a - b));
  });

  test('says what comes next and how far it is', () => {
    expect(rankOf(0)).toEqual({ rank: 'qulyn', next: 'tai', left: 5, way: 0 });
    expect(rankOf(14)).toMatchObject({ rank: 'tai', next: 'qunan', left: 36 });
    expect(rankOf(14).way).toBeCloseTo(0.2);
    expect(rankOf(2000)).toEqual({ rank: 'tulpar', next: null, left: 0, way: 1 });
  });

  test('a rank begins with a level', () => {
    expect([1, 2, 3, 4, 5].map(rankAtLevel)).toEqual(['qulyn', 'tai', null, null, 'qunan']);
  });

  test('each has its picture', () => {
    for (const rank of RANKS) {
      const file = fileURLToPath(new URL(`../../public${rankImage(rank)}`, import.meta.url));
      expect(existsSync(file), file).toBe(true);
    }
  });
});
