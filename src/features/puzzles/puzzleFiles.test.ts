// @vitest-environment node
// The puzzle files the site serves, as scripts/build-puzzles.mjs has written them. The script
// has played every puzzle through; here the best one of every file goes through the solver.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { PUZZLE_THEMES } from '@/chess';
import { goalOf } from './goal';
import {
  type PuzzleIndex,
  type PuzzleRow,
  type PuzzleSource,
  isPuzzleRow,
  toPuzzle,
} from './puzzleData';
import { solve, startPuzzle } from './solver';

const FOLDER = fileURLToPath(new URL('../../../public/data/puzzles', import.meta.url));
const read = (path: string) => readFileSync(join(FOLDER, path), 'utf8');

const paths = readdirSync(FOLDER, { recursive: true, encoding: 'utf8' })
  .map((path) => path.replaceAll('\\', '/'))
  .filter((path) => path.endsWith('.json'))
  .sort();
const texts = new Map(paths.map((path) => [path, read(path)]));
const index = JSON.parse(texts.get('index.json')!) as PuzzleIndex;
const shards = new Map<string, PuzzleRow[]>(
  paths.filter((path) => path !== 'index.json').map((path) => [path, JSON.parse(texts.get(path)!)]),
);

describe('public/data/puzzles', () => {
  test('is at most 8 MB', () => {
    const bytes = [...texts.values()].reduce((sum, text) => sum + Buffer.byteLength(text), 0);
    expect(bytes).toBeLessThanOrEqual(8_000_000);
  });

  test('has bands from 400 to 2300 and every theme of the site', () => {
    expect(index.bands).toEqual(Array.from({ length: 20 }, (_, i) => 400 + i * 100));
    expect(Object.keys(index.counts)).toEqual(['mixed', ...PUZZLE_THEMES]);
    for (const counts of Object.values(index.counts)) {
      expect(counts).toHaveLength(index.bands.length);
      expect(counts.reduce((a, b) => a + b)).toBeGreaterThan(500);
    }
  });

  test('has the files the index counts, and no others', () => {
    const counted = Object.entries(index.counts).flatMap(([source, counts]) =>
      counts.flatMap((count, i): [string, number][] =>
        count > 0 ? [[`${source}/${index.bands[i]}.json`, count]] : [],
      ),
    );
    expect(Object.fromEntries([...shards].map(([path, rows]) => [path, rows.length]))).toEqual(
      Object.fromEntries(counted),
    );
    const ids = new Set([...shards.values()].flatMap((rows) => rows.map(([id]) => id)));
    expect(index.total).toBe(ids.size);
  });

  test('holds each puzzle in the band of its rating and under its own themes, once a file', () => {
    const misplaced: string[] = [];
    for (const [path, rows] of shards) {
      const [source, band] = path.replace('.json', '').split('/') as [PuzzleSource, string];
      if (new Set(rows.map(([id]) => id)).size !== rows.length) misplaced.push(`${path}: twice`);
      for (const row of rows) {
        const { id, rating, themes } = toPuzzle(row);
        const isHere =
          isPuzzleRow(row) &&
          Math.floor(rating / 100) * 100 === Number(band) &&
          (source === 'mixed' || themes.includes(source)) &&
          themes.length === row[4].split(' ').filter(Boolean).length;
        if (!isHere) misplaced.push(`${path}: ${id}`);
      }
    }
    expect(misplaced).toEqual([]);
  });

  test('has puzzles that the solver can solve', () => {
    for (const [path, [row]] of shards) {
      const puzzle = toPuzzle(row);
      let state = startPuzzle(puzzle);
      for (const [i, uci] of puzzle.moves.entries()) {
        const [from, to, promotion] = [uci.slice(0, 2), uci.slice(2, 4), uci.slice(4)];
        const move = { from, to, promotion: (promotion || undefined) as 'q' | undefined };
        state = solve(state, i % 2 === 0 ? { type: 'step' } : { type: 'move', move });
      }
      expect(state.phase, `${path}: ${puzzle.id}`).toBe('solved');
      expect(state.result).toEqual({ solved: true, hinted: false });
    }
  }, 60_000); // about a second; other tests may run beside it on a slow machine

  test('has a goal for every puzzle, true of its themes, and enough of each kind', () => {
    const counts: Record<string, number> = {};
    const wrong: string[] = [];
    const puzzles = new Map([...shards.values()].flat().map((row) => [row[0], toPuzzle(row)]));
    for (const puzzle of puzzles.values()) {
      const goal = goalOf(startPuzzle(puzzle).solution);
      const kind = goal.kind === 'win' ? `win ${goal.piece}` : goal.kind;
      counts[kind] = (counts[kind] ?? 0) + 1;
      // Lichess names the length of a mate and says "promotion" itself: they must agree.
      const mateIn = puzzle.themes.find((theme) => theme.startsWith('mateIn'));
      const isWrong =
        (mateIn && !(goal.kind === 'mate' && goal.moves === Number(mateIn.slice(-1)))) ||
        (goal.kind === 'promote' && !puzzle.themes.includes('promotion'));
      if (isWrong) wrong.push(`${puzzle.id}: ${kind}`);
    }
    console.log(`goals of ${puzzles.size} puzzles`, counts);
    expect(wrong).toEqual([]);
    expect(puzzles.size).toBe(index.total);
    // Most puzzles are about something: "find the best move" is for the few that are not.
    expect(counts.best).toBeLessThan(puzzles.size / 5);
    for (const kind of ['mate', 'win q', 'win r', 'win b', 'win n', 'win p', 'promote']) {
      expect(counts[kind], kind).toBeGreaterThan(100);
    }
    expect(counts.material).toBeGreaterThan(100);
  }, 180_000);
});
