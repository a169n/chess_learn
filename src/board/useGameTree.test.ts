import { act, renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { GameTree } from '@/chess';
import { useGameTree, type GameTreeState } from './useGameTree';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const AFTER_E4_E5_NF3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
const AFTER_E4_C5 = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
/** A position of its own to start from: kings and one white pawn, White to move. */
const PAWN_ENDING = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';

function setup(initial?: GameTree, at?: string) {
  const { result } = renderHook(() => useGameTree(initial, at));
  const game = (): GameTreeState => result.current;
  /** Plays the moves one after the other and returns the ids of the nodes they lead to. */
  const play = (...moves: string[]): string[] => {
    const ids: string[] = [];
    for (const move of moves) {
      act(() => {
        ids.push(game().play(move)?.id ?? 'not played');
      });
    }
    return ids;
  };
  return { game, play };
}

/** The moves of the main line as they are written. */
const mainline = (game: GameTreeState) => game.tree.mainline().map((node) => node.move?.san);

describe('useGameTree', () => {
  test('starts at the usual position, before any move', () => {
    const { game } = setup();

    expect(game().fen).toBe(START);
    expect(game().currentId).toBe(game().tree.rootId);
    expect(game().node.move).toBeNull();
    expect(game().lastMove).toBeNull();
    expect(mainline(game())).toEqual([]);
  });

  test('plays a move written as text and stands on the position after it', () => {
    const { game } = setup();
    let played: ReturnType<GameTreeState['play']> = null;

    act(() => {
      played = game().play('e4');
    });

    expect(played).toMatchObject({ fen: AFTER_E4, ply: 1 });
    expect(game().fen).toBe(AFTER_E4);
    expect(game().node).toBe(played);
    expect(game().currentId).toBe(game().node.id);
    expect(game().lastMove).toEqual({ from: 'e2', to: 'e4' });
    expect(mainline(game())).toEqual(['e4']);
  });

  test('plays a move as the board reports it', () => {
    const { game, play } = setup();
    play('e4');

    act(() => {
      game().play({ from: 'e7', to: 'e5' });
    });

    expect(game().fen).toBe(AFTER_E4_E5);
    expect(game().lastMove).toEqual({ from: 'e7', to: 'e5' });
  });

  test('plays a promotion to the piece that was chosen', () => {
    const { game } = setup(GameTree.fromFen('8/P7/8/8/8/8/8/k6K w - - 0 1'));

    act(() => {
      game().play({ from: 'a7', to: 'a8', promotion: 'n' });
    });

    expect(game().fen).toBe('N7/8/8/8/8/8/8/k6K b - - 0 1');
  });

  test('a move that is not legal is not played: null comes back and nothing changes', () => {
    const { game, play } = setup();
    play('e4');
    const before = game();
    let played: ReturnType<GameTreeState['play']> = before.node;

    act(() => {
      played = game().play('e4');
    });

    expect(played).toBeNull();
    expect(game()).toBe(before);
    expect(mainline(game())).toEqual(['e4']);
  });

  test('steps back and forward through the moves', () => {
    const { game, play } = setup();
    play('e4', 'e5', 'Nf3');
    expect(game().fen).toBe(AFTER_E4_E5_NF3);

    act(() => game().prev());
    expect(game().fen).toBe(AFTER_E4_E5);
    expect(game().lastMove).toEqual({ from: 'e7', to: 'e5' });

    act(() => game().prev());
    expect(game().fen).toBe(AFTER_E4);

    act(() => game().next());
    expect(game().fen).toBe(AFTER_E4_E5);

    act(() => game().first());
    expect(game().fen).toBe(START);
    expect(game().lastMove).toBeNull();

    act(() => game().last());
    expect(game().fen).toBe(AFTER_E4_E5_NF3);
    // Stepping does not change the game.
    expect(mainline(game())).toEqual(['e4', 'e5', 'Nf3']);
  });

  test('stays where it is when there is no move to step to', () => {
    const { game, play } = setup();
    play('e4');

    act(() => game().next());
    act(() => game().last());
    expect(game().fen).toBe(AFTER_E4);

    act(() => game().first());
    act(() => game().prev());
    expect(game().fen).toBe(START);
  });

  test('goes to any move of the game by its id, and ignores an id the game does not have', () => {
    const { game, play } = setup();
    const [e4] = play('e4', 'e5', 'Nf3');

    act(() => game().goTo(e4));
    expect(game().fen).toBe(AFTER_E4);
    expect(game().currentId).toBe(e4);

    act(() => game().goTo('no such move'));
    expect(game().fen).toBe(AFTER_E4);

    act(() => game().goTo(game().tree.rootId));
    expect(game().fen).toBe(START);
  });

  test('a different move from an earlier position starts a variation', () => {
    const { game, play } = setup();
    const [e4, e5] = play('e4', 'e5');
    act(() => game().prev());

    const [c5] = play('c5');

    expect(game().fen).toBe(AFTER_E4_C5);
    expect(game().currentId).toBe(c5);
    // The move played first stays the main line; the other one stands beside it.
    expect(game().tree.get(e4).children).toEqual([e5, c5]);
    expect(mainline(game())).toEqual(['e4', 'e5']);
  });

  test('a move that was played there before leads to the same place again', () => {
    const { game, play } = setup();
    const [e4, e5] = play('e4', 'e5');
    act(() => game().first());

    expect(play('e4', 'e5')).toEqual([e4, e5]);
    expect(game().tree.get(game().tree.rootId).children).toEqual([e4]);
    expect(game().fen).toBe(AFTER_E4_E5);
  });

  test('stepping forward follows the main line, and the end is the end of the line it is on', () => {
    const { game, play } = setup();
    const [e4] = play('e4', 'e5', 'Nf3');
    act(() => game().goTo(e4));
    play('c5', 'Nc3');
    act(() => game().goTo(e4));

    act(() => game().next());
    expect(game().fen).toBe(AFTER_E4_E5);

    act(() => game().goTo(e4));
    play('c5');
    act(() => game().last());
    expect(game().node.move?.san).toBe('Nc3');
  });

  test('remove() on the second of three moves leaves one move and stands on it', () => {
    const { game, play } = setup();
    const [e4, e5, nf3] = play('e4', 'e5', 'Nf3');
    act(() => game().prev());
    expect(game().currentId).toBe(e5);

    act(() => game().remove());

    expect(mainline(game())).toEqual(['e4']);
    expect(game().currentId).toBe(e4);
    expect(game().fen).toBe(AFTER_E4);
    expect(game().lastMove).toEqual({ from: 'e2', to: 'e4' });
    expect(() => game().tree.get(e5)).toThrow();
    expect(() => game().tree.get(nf3)).toThrow();
  });

  test('removing a move that the current one comes after goes back to the move before it', () => {
    const { game, play } = setup();
    const [e4, e5] = play('e4', 'e5', 'Nf3');

    act(() => game().remove(e5));

    expect(mainline(game())).toEqual(['e4']);
    expect(game().currentId).toBe(e4);
    expect(game().fen).toBe(AFTER_E4);
  });

  test('removing a later move leaves the current one where it is', () => {
    const { game, play } = setup();
    const [e4, , nf3] = play('e4', 'e5', 'Nf3');
    act(() => game().goTo(e4));

    act(() => game().remove(nf3));

    expect(mainline(game())).toEqual(['e4', 'e5']);
    expect(game().currentId).toBe(e4);
  });

  test('removing a variation leaves the main line, and the current move on it, alone', () => {
    const { game, play } = setup();
    const [e4, e5] = play('e4', 'e5');
    act(() => game().goTo(e4));
    const [c5] = play('c5');
    act(() => game().goTo(e5));

    act(() => game().remove(c5));

    expect(game().tree.get(e4).children).toEqual([e5]);
    expect(game().currentId).toBe(e5);
    expect(game().fen).toBe(AFTER_E4_E5);
  });

  test('removing the first move of all leaves the starting position', () => {
    const { game, play } = setup();
    const [e4] = play('e4', 'e5');

    act(() => game().remove(e4));

    expect(mainline(game())).toEqual([]);
    expect(game().currentId).toBe(game().tree.rootId);
    expect(game().fen).toBe(START);
  });

  test('the starting position cannot be removed, and neither can a move the game does not have', () => {
    const { game, play } = setup();
    play('e4');
    act(() => game().first());
    const before = game();

    act(() => game().remove());
    act(() => game().remove(game().tree.rootId));
    act(() => game().remove('no such move'));

    expect(game()).toBe(before);
    expect(mainline(game())).toEqual(['e4']);
  });

  test('starts from the game it is given, at its beginning', () => {
    const tree = GameTree.fromPgn('1. e4 e5 2. Nf3 *');

    const { game } = setup(tree);

    expect(game().tree).toBe(tree);
    expect(game().fen).toBe(START);
    act(() => game().last());
    expect(game().fen).toBe(AFTER_E4_E5_NF3);
  });

  test('opens a game at the end of its main line when asked to', () => {
    // A game in progress that is shown again after the page was loaded anew.
    const tree = GameTree.fromPgn('1. e4 e5 2. Nf3 *');
    const shown: string[] = [];

    const { result } = renderHook(() => {
      const game = useGameTree(tree, 'end');
      shown.push(game.fen);
      return game;
    });

    expect(result.current.fen).toBe(AFTER_E4_E5_NF3);
    expect(result.current.node.move?.san).toBe('Nf3');
    expect(result.current.lastMove).toEqual({ from: 'g1', to: 'f3' });
    // The board never saw the starting position: nothing slides across it on arrival.
    expect(new Set(shown)).toEqual(new Set([AFTER_E4_E5_NF3]));
    // From there the game goes on as ever.
    act(() => result.current.prev());
    expect(result.current.fen).toBe(AFTER_E4_E5);
  });

  test('the end is the end of the main line, whatever variations there are', () => {
    const tree = GameTree.fromPgn('1. e4 e5 *');
    tree.addMove(tree.mainline()[0].id, 'c5');

    const { game } = setup(tree, 'end');

    expect(game().fen).toBe(AFTER_E4_E5);
  });

  test('opens a game at one of its moves, given the id of that move', () => {
    const tree = GameTree.fromPgn('1. e4 e5 2. Nf3 *');
    const [, e5] = tree.mainline();

    const { game } = setup(tree, e5.id);

    expect(game().currentId).toBe(e5.id);
    expect(game().fen).toBe(AFTER_E4_E5);
  });

  test('opens at the beginning for an id the game does not have, and for a game without moves', () => {
    const tree = GameTree.fromPgn('1. e4 e5 *');

    expect(setup(tree, 'n99').game().fen).toBe(START);
    expect(setup(tree, '').game().fen).toBe(START);
    expect(setup(GameTree.fromFen(PAWN_ENDING), 'end').game().fen).toBe(PAWN_ENDING);
    expect(setup(undefined, 'end').game().fen).toBe(START);
  });

  test('a game can start from a position of its own', () => {
    const { game, play } = setup(GameTree.fromFen(PAWN_ENDING));

    expect(game().fen).toBe(PAWN_ENDING);
    play('e4');
    expect(game().fen).toBe('4k3/8/8/8/4P3/8/8/4K3 b - - 0 1');
  });

  test('reset() starts again from the position the game started from', () => {
    const { game, play } = setup(GameTree.fromFen(PAWN_ENDING));
    const first = game().tree;
    play('e4', 'Kd7');

    act(() => game().reset());

    expect(game().fen).toBe(PAWN_ENDING);
    expect(mainline(game())).toEqual([]);
    expect(game().currentId).toBe(game().tree.rootId);
    // It is a new game: the old one is left as it was, for whoever still holds it.
    expect(game().tree).not.toBe(first);
    expect(first.mainline()).toHaveLength(2);
  });

  test('reset(tree) shows another game, from its beginning', () => {
    const { game, play } = setup();
    play('d4');
    const other = GameTree.fromPgn('1. e4 c5 *');

    act(() => game().reset(other));

    expect(game().tree).toBe(other);
    expect(game().fen).toBe(START);
    expect(mainline(game())).toEqual(['e4', 'c5']);
    act(() => game().next());
    expect(game().fen).toBe(AFTER_E4);
  });

  test('reset(tree, at) shows another game where it is asked to: at its end, or at a move', () => {
    const { game, play } = setup();
    play('d4');
    const other = GameTree.fromPgn('1. e4 e5 2. Nf3 *');

    act(() => game().reset(other, 'end'));
    expect(game().tree).toBe(other);
    expect(game().fen).toBe(AFTER_E4_E5_NF3);

    act(() => game().reset(other, other.mainline()[0].id));
    expect(game().fen).toBe(AFTER_E4);

    act(() => game().reset(other, 'n99'));
    expect(game().fen).toBe(START);
  });

  test('on a board that is not a legal position nothing can be played', () => {
    const { game } = setup(GameTree.fromFen('8/8/8/8/3R4/8/8/8'));
    let played: ReturnType<GameTreeState['play']> = game().node;

    act(() => {
      played = game().play({ from: 'd4', to: 'd8' });
    });

    expect(played).toBeNull();
    expect(game().fen).toBe('8/8/8/8/3R4/8/8/8');
  });

  test('several changes made at once all count, each from where the one before it left off', () => {
    const { game } = setup();

    act(() => {
      game().play('e4');
      game().play('e5');
      game().play('Nf3');
      game().prev();
    });

    expect(mainline(game())).toEqual(['e4', 'e5', 'Nf3']);
    expect(game().fen).toBe(AFTER_E4_E5);
  });

  test('tells its owner of every change, and of nothing when nothing changed', () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useGameTree();
    });
    const first = result.current;
    const rendersAtStart = renders;

    act(() => {
      result.current.play('e4');
    });
    const second = result.current;
    expect(second).not.toBe(first);
    expect(renders).toBe(rendersAtStart + 1);

    // A step to where it already is changes nothing.
    act(() => result.current.last());
    act(() => result.current.goTo(result.current.currentId));
    expect(result.current).toBe(second);
    expect(renders).toBe(rendersAtStart + 1);
  });

  test('its functions stay the same from one change to the next', () => {
    const { game, play } = setup();
    const { play: playFirst, prev, next, first, last, goTo, remove, reset } = game();

    play('e4');
    act(() => game().prev());

    expect(game().play).toBe(playFirst);
    expect(game().prev).toBe(prev);
    expect(game().next).toBe(next);
    expect(game().first).toBe(first);
    expect(game().last).toBe(last);
    expect(game().goTo).toBe(goTo);
    expect(game().remove).toBe(remove);
    expect(game().reset).toBe(reset);
  });
});
