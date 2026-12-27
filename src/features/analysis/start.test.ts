import { describe, expect, test } from 'vitest';
import { GameTree, START_FEN } from '@/chess';
import { packGame, type SavedScreen } from './saved';
import { chooseStart, isReturning, type Opening } from './start';

const KINGS = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';
const NO_KINGS = '8/8/8/8/3R4/8/8/8 w - - 0 1';
const query = (fen: string) => `?fen=${encodeURIComponent(fen)}`;

/** The board as the tab had it: 1. d4 d5, played on the page with that `fen` in its address. */
function saved(asked: string | null = null): SavedScreen {
  const tree = GameTree.fromFen();
  const d4 = tree.addMove(tree.rootId, 'd4')!;
  tree.addMove(d4.id, 'd5');
  return { game: packGame(tree, d4.id), orientation: 'black', asked };
}
/** A board without a move, as the page saves it when it has just been opened. */
const untouched = (asked: string | null): SavedScreen => {
  const tree = GameTree.fromFen();
  return { game: packGame(tree, tree.rootId), orientation: 'white', asked };
};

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
    expect(choose({ search: '?fen=4k3/8/8/8/8/8/8/4K2R_w_K_-_0_1' }).start).toBe(KINGS);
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
    for (const fen of [KINGS, NO_KINGS]) {
      expect(choose({ saved: saved(fen), search: query(fen), returning: true })).toEqual(AS_LEFT);
    }
  });

  test('a saved game that belongs to another address is not shown for this one', () => {
    // Position A, another page, position B in the same tab, and Back to the page of A.
    for (const other of [KINGS.replace(' w ', ' b '), null]) {
      expect(choose({ saved: saved(other), search: query(KINGS), returning: true })).toEqual({
        ...FRESH,
        start: KINGS,
      });
    }
  });

  test('a reload says again that the position is no good, until a move is played', () => {
    const opening = { search: query(NO_KINGS), returning: true };
    expect(choose({ ...opening, saved: untouched(NO_KINGS) })).toEqual({
      ...FRESH,
      problem: 'fen',
    });
    // The position in the address was fine, and the learner took no move back: nothing to say.
    expect(
      choose({ search: query(KINGS), returning: true, saved: untouched(KINGS) }).problem,
    ).toBeNull();
  });

  describe('the address a game belongs to', () => {
    const askedOf = (opening: Partial<Opening>) =>
      chooseStart({ search: '', pgn: null, saved: null, returning: false, ...opening }).asked;

    test('is the one the page was opened with', () => {
      expect(askedOf({})).toBeNull();
      expect(askedOf({ search: query(KINGS) })).toBe(KINGS);
      expect(askedOf({ search: '?fen=rubbish' })).toBe('rubbish');
    });

    test('stays with a game that is shown again without it (the language switch drops it)', () => {
      expect(askedOf({ saved: saved(KINGS) })).toBe(KINGS);
    });
  });

  describe('the game of this tab, when another one is shown', () => {
    const beforeOf = (opening: Partial<Opening>) =>
      chooseStart({ search: '', pgn: null, saved: saved(), returning: false, ...opening }).before;

    test('can be brought back', () => {
      const { game } = saved();
      expect(beforeOf({ search: query(KINGS) })).toEqual(game);
      expect(beforeOf({ search: '?fen=rubbish' })).toEqual(game);
      expect(beforeOf({ pgn: '1. e4 e5 *' })).toEqual(game);
      expect(beforeOf({ pgn: 'rubbish' })).toEqual(game);
      expect(beforeOf({ search: query(KINGS), returning: true })).toEqual(game);
    });

    test('is none when it is the one that is shown, has no moves or is damaged', () => {
      expect(beforeOf({})).toBeNull();
      expect(beforeOf({ search: query(KINGS), saved: null })).toBeNull();
      expect(beforeOf({ search: query(KINGS), saved: untouched(null) })).toBeNull();
      const damaged = { ...saved(), game: { fen: 'x', moves: [[0, 'e2e4']] } };
      expect(
        beforeOf({ search: query(KINGS), saved: damaged as unknown as SavedScreen }),
      ).toBeNull();
    });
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
