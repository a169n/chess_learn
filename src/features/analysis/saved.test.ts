import { afterEach, describe, expect, test, vi } from 'vitest';
import { GameTree } from '@/chess';
import {
  packGame,
  readEngineOn,
  readScreen,
  saveEngineOn,
  saveScreen,
  unpackGame,
  type SavedScreen,
} from './saved';

const KINGS = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

/** 1. e4 e5 (1… c5 2. Nf3) 2. Nf3, standing on 1… c5, with a tag and a comment. */
function sample() {
  const tree = GameTree.fromFen();
  const play = (from: string, move: string) => tree.addMove(from, move)!.id;
  const e4 = play(tree.rootId, 'e4');
  const e5 = play(e4, 'e5');
  const c5 = play(e4, 'c5');
  play(c5, 'Nf3');
  play(e5, 'Nf3');
  tree.headers = { White: 'Anna' };
  tree.get(e4).comment = 'The best by test';
  return { tree, at: c5 };
}

/** A tree as nested moves, without the ids. */
function outline(tree: GameTree, id = tree.rootId): unknown[] {
  return tree.get(id).children.map((child) => [tree.get(child).move?.san, outline(tree, child)]);
}

describe('packGame and unpackGame', () => {
  test('a game comes back with its variations, tags, comments and place', () => {
    const { tree, at } = sample();
    // As storage keeps it.
    const back = unpackGame(JSON.parse(JSON.stringify(packGame(tree, at))))!;

    expect(outline(back.tree)).toEqual(outline(tree));
    expect(outline(back.tree)).toEqual([
      [
        'e4',
        [
          ['e5', [['Nf3', []]]],
          ['c5', [['Nf3', []]]],
        ],
      ],
    ]);
    expect(back.tree.headers).toEqual({ White: 'Anna' });
    expect(back.tree.mainline()[0].comment).toBe('The best by test');
    expect(back.tree.get(back.at).move?.san).toBe('c5');
  });

  test('a game from another position, without moves', () => {
    const tree = GameTree.fromFen(KINGS);
    const back = unpackGame(packGame(tree, tree.rootId))!;
    expect(back.tree.get(back.tree.rootId).fen).toBe(KINGS);
    expect(back.at).toBe(back.tree.rootId);
  });

  test('a variation that was removed is not kept', () => {
    const { tree, at } = sample();
    tree.remove(at);
    const back = unpackGame(packGame(tree, tree.rootId))!;
    expect(outline(back.tree)).toEqual([['e4', [['e5', [['Nf3', []]]]]]]);
  });

  test.each([
    null,
    'text',
    {},
    { fen: 'rubbish', headers: {}, moves: [], at: 0 },
    // A position the engine must never see.
    { fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', headers: {}, moves: [], at: 0 },
    { fen: KINGS, headers: {}, moves: [[0, 'e2e4']], at: 0 },
    { fen: KINGS, headers: {}, moves: [[7, 'e1e2']], at: 0 },
    { fen: KINGS, headers: {}, moves: 5, at: 0 },
  ])('anything else is refused (%j)', (value) => {
    expect(unpackGame(value)).toBeNull();
  });

  test('a place that is not there leads to the start', () => {
    const back = unpackGame({ fen: KINGS, moves: [[0, 'e1e2']], at: 9 })!;
    expect(back.at).toBe(back.tree.rootId);
  });
});

describe('the screen in the tab', () => {
  const screen = (): SavedScreen => {
    const { tree, at } = sample();
    return { game: packGame(tree, at), orientation: 'black', asked: KINGS };
  };

  test('is read back', () => {
    saveScreen(screen());
    expect(readScreen()).toEqual(screen());
  });

  test('is null when there is none, or it is not JSON', () => {
    expect(readScreen()).toBeNull();
    sessionStorage.setItem('cl.analysis.current', '{');
    expect(readScreen()).toBeNull();
  });

  test('does nothing without storage', () => {
    vi.stubGlobal('sessionStorage', undefined);
    vi.stubGlobal('localStorage', undefined);
    expect(() => saveScreen(screen())).not.toThrow();
    expect(readScreen()).toBeNull();
    expect(() => saveEngineOn(true)).not.toThrow();
    expect(readEngineOn()).toBe(false);
    vi.unstubAllGlobals();
  });
});

describe('the engine switch', () => {
  test('is off on the first visit and remembered afterwards', () => {
    expect(readEngineOn()).toBe(false);
    saveEngineOn(true);
    expect(readEngineOn()).toBe(true);
    saveEngineOn(false);
    expect(readEngineOn()).toBe(false);
  });
});
