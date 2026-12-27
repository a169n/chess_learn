import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { withBase } from '@/lib/paths';

const ROW = ['Iz0nf', '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', 'g8h8 a1a8', 469, 'mateIn1 endgame'];
const INDEX = { bands: [400], counts: { mixed: [1] }, total: 1 };

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
const answer = (body: unknown) => fetchMock.mockResolvedValueOnce(Response.json(body));

/** The module with nothing loaded yet. */
async function fresh() {
  vi.resetModules();
  return import('./puzzleData');
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('toPuzzle', () => {
  test('gives the parts of a row their names', async () => {
    const { toPuzzle } = await fresh();
    expect(toPuzzle(['Iz0nf', 'fen', 'g8h8 a1a8', 469, 'mateIn1 endgame'])).toEqual({
      id: 'Iz0nf',
      fen: 'fen',
      moves: ['g8h8', 'a1a8'],
      rating: 469,
      themes: ['mateIn1', 'endgame'],
    });
  });

  test('a puzzle may have no themes, and names the site does not know are dropped', async () => {
    const { toPuzzle } = await fresh();
    expect(toPuzzle(['Iz0nf', 'fen', 'g8h8 a1a8', 469, '']).themes).toEqual([]);
    expect(toPuzzle(['Iz0nf', 'fen', 'g8h8 a1a8', 469, 'short fork']).themes).toEqual(['fork']);
  });
});

describe('loadPuzzles', () => {
  test('fetches a file under the base path, once', async () => {
    const { loadPuzzles } = await fresh();
    answer([ROW]);
    const [first, second] = await Promise.all([loadPuzzles('fork', 400), loadPuzzles('fork', 400)]);
    expect(first).toHaveLength(1);
    expect(first[0]).toMatchObject({ id: 'Iz0nf', rating: 469 });
    expect(second).toBe(first);
    expect(fetchMock.mock.calls).toEqual([[withBase('data/puzzles/fork/400.json')]]);
  });

  test('a failure is reported by name, and the next call tries again', async () => {
    const { loadPuzzles } = await fresh();
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    await expect(loadPuzzles('mixed', 400)).rejects.toThrow('puzzles-unavailable');
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    await expect(loadPuzzles('mixed', 400)).rejects.toThrow('puzzles-unavailable');
    answer({ not: 'a list' });
    await expect(loadPuzzles('mixed', 400)).rejects.toThrow('puzzles-unavailable');
    answer([['only', 'two']]);
    await expect(loadPuzzles('mixed', 400)).rejects.toThrow('puzzles-unavailable');
    answer([ROW]);
    expect(await loadPuzzles('mixed', 400)).toHaveLength(1);
  });
});

describe('loadPuzzleIndex', () => {
  test('fetches the index once', async () => {
    const { loadPuzzleIndex } = await fresh();
    answer(INDEX);
    expect(await loadPuzzleIndex()).toEqual(INDEX);
    expect(await loadPuzzleIndex()).toEqual(INDEX);
    expect(fetchMock.mock.calls).toEqual([[withBase('data/puzzles/index.json')]]);
  });

  test('something else than an index is a failure', async () => {
    const { loadPuzzleIndex } = await fresh();
    answer([]);
    await expect(loadPuzzleIndex()).rejects.toThrow('puzzles-unavailable');
    answer(INDEX);
    expect(await loadPuzzleIndex()).toEqual(INDEX);
  });
});
