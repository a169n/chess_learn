// @vitest-environment node
// The list of the puzzles of the days as scripts/build-day.mjs has written it: every one is played
// through, and the rules of the design are held against it.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import {
  MATES_A_WEEK,
  RATINGS,
  WEEKS_A_FILE,
  isFair,
  lookAt,
  readDays,
} from '../../../../scripts/build-day.mjs';
import { DAYS_A_FILE, LIST_DAYS } from '@/lib/days';
import { goalOf } from '../goal';
import { toPuzzle } from '../puzzleData';
import { solve, startPuzzle } from '../solver';
import type { DayRow } from './dayData';

const FOLDER = fileURLToPath(new URL('../../../../public/data/day', import.meta.url));
const days = readDays(FOLDER) as DayRow[];
const seen = days.map(([, fen, moves]) => lookAt({ fen, moves }));

/** Files that are out, and what is in them, one after the other. Later files get a line of their own. */
const PUBLISHED: [from: number, to: number, sha256: string][] = [
  [0, 38, '1873dd01773403db300d6fb66f29cd74f8a8f16810fb37fee2af688fefd99e4a'],
];

describe('public/data/day', () => {
  test('what is out never changes: somebody has solved it, and has its address', () => {
    for (const [from, to, sha] of PUBLISHED) {
      const hash = createHash('sha256');
      for (let n = from; n <= to; n++) hash.update(readFileSync(join(FOLDER, `${n}.json`)));
      expect(hash.digest('hex')).toBe(sha);
    }
    const last = Math.max(...PUBLISHED.map(([, to]) => to));
    expect(readdirSync(FOLDER)).toHaveLength(last + 1);
  });

  test('has as many days as the site reckons with, four weeks a file, and is small', () => {
    expect(days).toHaveLength(LIST_DAYS);
    expect(DAYS_A_FILE).toBe(WEEKS_A_FILE * 7);
    for (const name of readdirSync(FOLDER)) {
      const text = readFileSync(join(FOLDER, name), 'utf8');
      expect(JSON.parse(text)).toHaveLength(DAYS_A_FILE);
      expect(text.length).toBeLessThan(6000);
    }
  });

  test('no puzzle, no position and no answer comes twice', () => {
    expect(new Set(days.map(([id]) => id)).size).toBe(days.length);
    expect(new Set(days.map((row) => row[5])).size).toBe(days.length);
    expect(new Set(seen.map(({ answer }) => answer)).size).toBe(days.length);
  });

  test('each has something to find, and is as hard as its day of the week', () => {
    const wrong = days.flatMap(([id, , , rating, , position], i) => {
      const [from, to] = RATINGS[i % 7];
      const isRight =
        isFair(seen[i]) && rating >= from && rating < to && position === seen[i].position;
      return isRight ? [] : [id];
    });
    expect(wrong).toEqual([]);
  });

  test('a week has not only mates, and one promotion at most', () => {
    for (let i = 0; i < days.length; i += 7) {
      const week = seen.slice(i, i + 7);
      expect(week.filter(({ isMate }) => isMate).length).toBeLessThanOrEqual(MATES_A_WEEK);
      expect(week.filter(({ promotions }) => promotions !== '').length).toBeLessThanOrEqual(1);
    }
  });

  test('the solver solves every one, and there is always something to say', () => {
    for (const [id, fen, moves, rating, themes] of days) {
      let state = startPuzzle(toPuzzle([id, fen, moves, rating, themes]));
      expect(goalOf(state.solution).kind, id).not.toBe('best');
      for (const [i, uci] of state.puzzle.moves.entries()) {
        const promotion = (uci.slice(4) || undefined) as 'q' | undefined;
        const move = { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion };
        state = solve(state, i % 2 === 0 ? { type: 'step' } : { type: 'move', move });
      }
      expect(state.phase, id).toBe('solved');
    }
  }, 60_000);
});
