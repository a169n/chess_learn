import { describe, expect, test, vi } from 'vitest';
import { bandsByNearness, choosePuzzle, nextPuzzle } from './picker';
import type { Puzzle, PuzzleIndex, PuzzleSource } from './puzzleData';

const BANDS = Array.from({ length: 20 }, (_, i) => 400 + i * 100);

function puzzle(id: string, rating = 800): Puzzle {
  return { id, rating, fen: '', moves: [], themes: [] };
}

describe('bandsByNearness', () => {
  test('starts with the band of the rating and widens outward', () => {
    expect(bandsByNearness(850, BANDS).slice(0, 5)).toEqual([800, 900, 700, 1000, 600]);
    expect(bandsByNearness(849, BANDS).slice(0, 5)).toEqual([800, 700, 900, 600, 1000]);
    expect(bandsByNearness(800, BANDS).slice(0, 3)).toEqual([800, 700, 900]);
    expect(bandsByNearness(899, BANDS).slice(0, 3)).toEqual([800, 900, 700]);
  });

  test('a rating outside the bands starts at the end nearest to it', () => {
    expect(bandsByNearness(100, BANDS)).toEqual(BANDS);
    expect(bandsByNearness(2700, BANDS)).toEqual([...BANDS].reverse());
  });

  test('has every band once and leaves the list it was given alone', () => {
    const bands = [...BANDS];
    expect([...bandsByNearness(1234, bands)].sort((a, b) => a - b)).toEqual(BANDS);
    expect(bands).toEqual(BANDS);
  });
});

describe('choosePuzzle', () => {
  const list = [puzzle('a'), puzzle('b'), puzzle('c'), puzzle('d')];

  test('draws evenly from the puzzles that are not used', () => {
    const used = new Set(['b']);
    expect(choosePuzzle(list, used, () => 0)?.id).toBe('a');
    expect(choosePuzzle(list, used, () => 0.34)?.id).toBe('c');
    expect(choosePuzzle(list, used, () => 0.999)?.id).toBe('d');
  });

  test('is null when all are used', () => {
    expect(choosePuzzle(list, new Set(['a', 'b', 'c', 'd']), () => 0)).toBeNull();
    expect(choosePuzzle([], new Set(), () => 0)).toBeNull();
  });
});

describe('nextPuzzle', () => {
  const SHARDS: Record<string, Puzzle[]> = {
    'mixed/700': [puzzle('m7', 750)],
    'mixed/800': [puzzle('m8a', 810), puzzle('m8b', 820)],
    'mixed/900': [puzzle('m9', 930)],
    'fork/900': [puzzle('f9', 930)],
    'fork/1200': [puzzle('f12', 1200)],
  };
  const count = (source: string) => BANDS.map((band) => SHARDS[`${source}/${band}`]?.length ?? 0);
  const index = {
    bands: BANDS,
    counts: { mixed: count('mixed'), fork: count('fork') },
    total: 6,
  } as unknown as PuzzleIndex;

  async function pick(source: PuzzleSource, rating: number, used: string[]) {
    const load = vi.fn(async (from: PuzzleSource, band: number) => SHARDS[`${from}/${band}`]);
    const found = await nextPuzzle({
      index,
      source,
      rating,
      used: new Set(used),
      load,
      rng: () => 0,
    });
    return { id: found?.id ?? null, loaded: load.mock.calls };
  }

  test("takes a puzzle of the learner's band and loads nothing else", async () => {
    expect(await pick('mixed', 840, [])).toEqual({ id: 'm8a', loaded: [['mixed', 800]] });
  });

  test('never serves a puzzle that is used', async () => {
    expect((await pick('mixed', 840, ['m8a'])).id).toBe('m8b');
  });

  test('widens outward when a band is used up', async () => {
    expect((await pick('mixed', 840, ['m8a', 'm8b'])).id).toBe('m7');
    expect((await pick('mixed', 860, ['m8a', 'm8b'])).id).toBe('m9');
    expect((await pick('mixed', 840, ['m8a', 'm8b', 'm7'])).id).toBe('m9');
  });

  test('stays within the theme and does not ask for files that do not exist', async () => {
    expect(await pick('fork', 800, [])).toEqual({ id: 'f9', loaded: [['fork', 900]] });
    expect(await pick('fork', 800, ['f9'])).toEqual({
      id: 'f12',
      loaded: [
        ['fork', 900],
        ['fork', 1200],
      ],
    });
  });

  test('is null when every puzzle of the source is used', async () => {
    expect((await pick('fork', 800, ['f9', 'f12'])).id).toBeNull();
  });

  test('a file that cannot be loaded is an error, not an empty band', async () => {
    const load = async () => {
      throw new Error('puzzles-unavailable');
    };
    await expect(
      nextPuzzle({ index, source: 'mixed', rating: 800, used: new Set(), load }),
    ).rejects.toThrow('puzzles-unavailable');
  });
});
