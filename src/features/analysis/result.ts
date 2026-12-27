// The result of a loaded game while the learner changes the game.
import type { GameTree } from '@/chess';
import { resultAt } from './position';

const WRITTEN = { white: '1-0', black: '0-1', draw: '1/2-1/2' };

/**
 * Makes a change to a game and returns what the change returns. A game that was loaded
 * brings its result with it (the Result tag, which `toPgn` writes). Once its main line is
 * another, that result is no longer true, nor is the reason for it (the Termination tag). It becomes what the last position says, and '*'
 * where the game is not over there.
 */
export function keepResultTrue<T>(tree: GameTree, change: () => T): T {
  // An id is never used twice in a tree, so the last move stands for the whole line.
  const end = () => tree.mainline().at(-1) ?? tree.get(tree.rootId);
  const before = end().id;
  const changed = change();
  const last = end();
  if (last.id !== before && 'Result' in tree.headers) {
    const result = resultAt(last.fen);
    // New tags: the game that Restore brings back keeps the old ones.
    tree.headers = { ...tree.headers, Result: result ? WRITTEN[result] : '*' };
    delete tree.headers.Termination;
  }
  return changed;
}
