// A game on a screen with a board: a `GameTree` and the move the board stands on, with
// the steps a learner takes through it.
//
// A `GameTree` is changed in place and tells nobody. This hook does the telling: every
// change made through its functions draws its owner again. A change made to the tree
// behind its back (`tree.addMove`, a comment, the headers) does not.
import { useState, useSyncExternalStore } from 'react';
import { GameTree, type Square, type TreeNode } from '@/chess';
import type { BoardMove } from './Board';

export interface GameTreeState {
  /** The game. It is the same object until `reset` puts another in its place. */
  tree: GameTree;
  /** The id of the move the board stands on; the root's id before any move. */
  currentId: string;
  /** That move's node. */
  node: TreeNode;
  /** The position to show. */
  fen: string;
  /** The squares of the move that led to it, for the board; null at the start. */
  lastMove: { from: Square; to: Square } | null;
  /** Goes to a move of the game. An id the game does not have is ignored. */
  goTo(id: string): void;
  /** Goes to the position before the first move. */
  first(): void;
  /** Goes one move back. */
  prev(): void;
  /** Goes one move on, along the main line from where it stands. */
  next(): void;
  /** Goes to the end of the line it stands on. */
  last(): void;
  /**
   * Plays a move from the current position and goes to it: a move as the board reports
   * it, or as text (SAN or UCI). A move that was played there before leads to the same
   * node again; the first move played from a position is its main line, every other one
   * a variation. null, and no change, when the move is not legal.
   */
  play(move: BoardMove | string): TreeNode | null;
  /**
   * Removes a move and everything after it: the current move when no id is given. When
   * the current move is among those removed, the move before the removed one becomes the
   * current one. The starting position cannot be removed.
   */
  remove(id?: string): void;
  /**
   * Shows another game: from its beginning, or where `at` says (see `useGameTree`).
   * Without a game: a new one from the position this one started from.
   */
  reset(tree?: GameTree, at?: string): void;
}

/**
 * The id of the move a game is opened at: the last move of its main line for 'end', the
 * move with that id for an id the game has, and the starting position for anything else.
 */
function openingOf(tree: GameTree, at: string | undefined): string {
  if (at === 'end') return tree.mainline().at(-1)?.id ?? tree.rootId;
  try {
    return at === undefined ? tree.rootId : tree.get(at).id;
  } catch {
    return tree.rootId;
  }
}

function createGame(initial: GameTree, at: string | undefined) {
  let tree = initial;
  let currentId = openingOf(tree, at);
  let state: GameTreeState;
  const listeners = new Set<() => void>();

  const find = (id: string): TreeNode | null => {
    try {
      return tree.get(id);
    } catch {
      return null;
    }
  };

  /** Draws up what the owner gets. A new object each time: that is how React sees a change. */
  function describe(): GameTreeState {
    const node = tree.get(currentId);
    const lastMove = node.move ? { from: node.move.from, to: node.move.to } : null;
    return { tree, currentId, node, fen: node.fen, lastMove, ...actions };
  }

  function changed(): void {
    state = describe();
    for (const listener of [...listeners]) listener();
  }

  function stand(id: string): void {
    if (id === currentId) return;
    currentId = id;
    changed();
  }

  // Each of these reads the game as it is at the moment of the call, so several calls in
  // a row build on each other, also before React has drawn anything again.
  const actions: Pick<
    GameTreeState,
    'goTo' | 'first' | 'prev' | 'next' | 'last' | 'play' | 'remove' | 'reset'
  > = {
    goTo(id) {
      if (find(id)) stand(id);
    },
    first() {
      stand(tree.rootId);
    },
    prev() {
      const { parentId } = tree.get(currentId);
      if (parentId !== null) stand(parentId);
    },
    next() {
      const [child] = tree.get(currentId).children;
      if (child !== undefined) stand(child);
    },
    last() {
      let node = tree.get(currentId);
      while (node.children.length > 0) node = tree.get(node.children[0]);
      stand(node.id);
    },
    play(move) {
      const node = tree.addMove(currentId, move);
      if (!node) return null;
      currentId = node.id;
      changed();
      return node;
    },
    remove(id = currentId) {
      const doomed = find(id);
      if (!doomed || doomed.parentId === null) return;
      // `GameTree.get` throws for a move that is gone: step off it before it goes.
      if (tree.pathTo(currentId).some((node) => node.id === id)) currentId = doomed.parentId;
      tree.remove(id);
      changed();
    },
    reset(next, at) {
      tree = next ?? GameTree.fromFen(tree.get(tree.rootId).fen);
      currentId = openingOf(tree, next ? at : undefined);
      changed();
    },
  };

  state = describe();

  return {
    getState: () => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * The state of one game for a component. `initial` is the game to start with; without it
 * a new game from the usual starting position. `at` is where that game is opened: at its
 * beginning when nothing is said, at the end of its main line for `'end'` (a game in
 * progress that is shown again after the page was loaded anew stands where it stood, and
 * no piece slides there from the starting position), or at the move with the id given.
 * Both are read once: to show another game later, call `reset(tree, at)`.
 *
 *     const game = useGameTree();
 *     <Board fen={game.fen} lastMove={game.lastMove} movable="both"
 *            onMove={(move) => game.play(move) !== null} />
 *     <MoveList tree={game.tree} currentId={game.currentId} onSelect={game.goTo} />
 *     <GameNav onFirst={game.first} onPrev={game.prev} onNext={game.next} onLast={game.last}
 *              canPrev={game.node.parentId !== null} canNext={game.node.children.length > 0} />
 */
export function useGameTree(initial?: GameTree, at?: string): GameTreeState {
  const [game] = useState(() => createGame(initial ?? GameTree.fromFen(), at));
  return useSyncExternalStore(game.subscribe, game.getState, game.getState);
}
