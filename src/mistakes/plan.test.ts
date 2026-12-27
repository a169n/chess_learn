import { describe, expect, test } from 'vitest';
import type { Mistake } from '@/storage';
import { nextDay, todayOf, waitingByGame } from './plan';
import { mistake } from './testing';

const DAY = 86_400_000;
/** An afternoon, by the learner's clock. */
const NOW = new Date(2026, 11, 27, 15).getTime();
const ids = (rows: Mistake[]) => rows.map(({ id }) => id);

describe('the day', () => {
  test('what comes back is first, the longest due before the others; then the newest game', () => {
    const rows = [
      mistake({ id: 'old game', madeAt: 1 }),
      mistake({ id: 'new game, later', madeAt: 9, games: [['b', 30]] }),
      mistake({ id: 'new game', madeAt: 9, games: [['b', 12]] }),
      mistake({ id: 'due', dueAt: NOW - DAY, triedAt: NOW - 4 * DAY }),
      mistake({ id: 'long due', dueAt: NOW - 5 * DAY, triedAt: NOW - 8 * DAY }),
      mistake({ id: 'tomorrow', dueAt: NOW + DAY, triedAt: NOW - DAY }),
      mistake({ id: 'learnt', clean: 3, triedAt: NOW - DAY }),
      mistake({ id: 'away', away: true }),
    ];
    const { next, waiting } = todayOf(rows, NOW);
    expect(ids(next)).toEqual(['long due', 'due', 'new game', 'new game, later', 'old game']);
    expect(waiting).toBe(5);
    expect(nextDay(rows, NOW)).toBe(NOW + DAY);
  });

  test('it has ten, with those that were tried today', () => {
    const rows = Array.from({ length: 15 }, (_, i) => mistake({ id: `${i}` }));
    expect(todayOf(rows, NOW)).toMatchObject({ done: 0, total: 10, waiting: 15 });
    const tried = rows.map((row, i) =>
      i < 10 ? { ...row, triedAt: NOW - 1000, dueAt: NOW + DAY } : row,
    );
    expect(todayOf(tried, NOW)).toMatchObject({ next: [], done: 10, total: 10, waiting: 5 });
    expect(todayOf(tried, NOW, { limit: 20 })).toMatchObject({ done: 10, total: 15 });
    // The next morning there are ten again.
    expect(todayOf(tried, NOW + DAY).next).toHaveLength(10);
  });

  test('the mistakes of one game are not counted by the day', () => {
    const rows = Array.from({ length: 12 }, (_, i) =>
      mistake({ id: `${i}`, games: [['a', i]], triedAt: NOW, dueAt: NOW + DAY }),
    );
    rows.push(mistake({ id: 'x', games: [['b', 1]] }));
    expect(todayOf(rows, NOW, { game: 'b' })).toMatchObject({ done: 0, total: 1, waiting: 1 });
  });
});

test('how many of each game wait', () => {
  const rows = [
    mistake({ id: '1', games: [['a', 1]] }),
    mistake({
      id: '2',
      games: [
        ['b', 4],
        ['a', 2],
      ],
    }),
    mistake({ id: '3', games: [['a', 9]], away: true }),
  ];
  expect([...waitingByGame(rows, NOW)]).toEqual([
    ['a', 2],
    ['b', 1],
  ]);
});
