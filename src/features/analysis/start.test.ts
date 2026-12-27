import { describe, expect, test } from 'vitest';
import { GameTree, START_FEN } from '@/chess';
import { packGame, type SavedScreen } from './saved';
import { chooseStart, isReturning, type Opening } from './start';

const KINGS = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';
const NO_KINGS = '8/8/8/8/3R4/8/8/8 w - - 0 1';
const query = (fen: string) => `?fen=${encodeURIComponent(fen)}`;

function saved(): SavedScreen {
  const tree = GameTree.fromFen();
  const d4 = tree.addMove(tree.rootId, 'd4')!;
  tree.addMove(d4.id, 'd5');
  return { game: packGame(tree, d4.id), orientation: 'black' };
}

function choose(opening: Partial<Opening>) {
  const { tree, at, orientation, problem } = chooseStart({
    search: '',
    pgn: null,
    saved: null,
    returning: false,
    ...opening,
  });
  return {
    start: tree.get(tree.rootId).fen,
    moves: tree.mainline().map((node) => node.move?.san),
    at: tree.get(at ?? tree.rootId).move?.san ?? null,
    orientation,
    problem,
  };
}

const FRESH = { start: START_FEN, moves: [], at: null, orientation: 'white', problem: null };

describe('chooseStart', () => {
  test('the first visit shows the start position', () => {
    expect(choose({})).toEqual(FRESH);
    expect(choose({ search: '?fen=' })).toEqual(FRESH);
  });

  test('a position in the address is shown as the chess core writes it', () => {
    expect(choose({ search: query('4k3/8/8/8/8/8/8/4K2R w KQ') })).toEqual({
      ...FRESH,
      start: KINGS,
    });
    // Links are also written with plus signs or underscores for spaces.
    expect(choose({ search: '?fen=4k3/8/8/8/8/8/8/4K2R+w+K+-+0+1' }).start).toBe(KINGS);
  });

  test.each([NO_KINGS, 'rubbish'])('a position that is no good is told: %s', (fen) => {
    expect(choose({ search: query(fen) })).toEqual({ ...FRESH, problem: 'fen' });
  });

  test('a game handed over by another page is shown from its beginning', () => {
    expect(choose({ pgn: '1. e4 e5 *', saved: saved(), search: query(KINGS) })).toEqual({
      ...FRESH,
      moves: ['e4', 'e5'],
    });
  });

  test('a game handed over that cannot be read is told', () => {
    expect(choose({ pgn: '1. e4 Ke3', saved: saved() })).toEqual({ ...FRESH, problem: 'pgn' });
  });

  const AS_LEFT = { ...FRESH, moves: ['d4', 'd5'], at: 'd4', orientation: 'black' };

  test('the game of this tab is there again', () => {
    expect(choose({ saved: saved() })).toEqual(AS_LEFT);
  });

  test('a link to a position wins over the game of this tab', () => {
    expect(choose({ saved: saved(), search: query(KINGS) })).toMatchObject({ start: KINGS });
    expect(choose({ saved: saved(), search: query(NO_KINGS) })).toEqual({
      ...FRESH,
      problem: 'fen',
    });
  });

  test('but the same page again (a reload) shows the game as it was left', () => {
    expect(choose({ saved: saved(), search: query(KINGS), returning: true })).toEqual(AS_LEFT);
    expect(choose({ saved: saved(), search: query(NO_KINGS), returning: true })).toEqual(AS_LEFT);
  });

  test('a saved game that is damaged is passed over', () => {
    const damaged = { game: { fen: 'x' }, orientation: 'up' } as unknown as SavedScreen;
    expect(choose({ saved: damaged })).toEqual(FRESH);
  });
});

describe('isReturning', () => {
  const here = 'https://site.test/ru/analysis/';
  test.each([
    ['reload', '', true],
    ['back_forward', '', true],
    ['navigate', '', false],
    ['navigate', 'https://site.test/ru/puzzles/', false],
    // The language switch: the same page in the other language.
    ['navigate', 'https://site.test/en/analysis/?fen=x', true],
    ['navigate', 'https://other.test/en/analysis/', false],
    // A link on this page to this page: a new start.
    ['navigate', 'https://site.test/ru/analysis/', false],
    [undefined, 'not an address', false],
  ])('%s from "%s": %s', (type, referrer, expected) => {
    expect(isReturning(type, referrer, here)).toBe(expected);
  });
});
