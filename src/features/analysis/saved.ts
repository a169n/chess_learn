// What the analysis board remembers. The game on the board, with its variations, is kept for
// the tab and, once there is something in it, as the last one for the browser
// (src/storage/lastAnalysis.ts): it is there again after a reload, in the other language, and
// on another day. Whether the engine is on is kept for the browser. Without storage the board
// works and remembers nothing.
import { GameTree, normalizeFen } from '@/chess';
import type { PackedGame } from '@/storage';

const ENGINE_KEY = 'cl.analysis.engine';

export function packGame(tree: GameTree, currentId: string): PackedGame {
  const root = tree.get(tree.rootId);
  const moves: PackedGame['moves'] = [];
  // Every move is put down before the ones that follow it, and before its younger siblings.
  const ids = [root.id];
  for (const [parent, id] of ids.entries()) {
    for (const childId of tree.get(id).children) {
      const { move, comment } = tree.get(childId);
      if (!move) continue;
      moves.push(comment ? [parent, move.uci, comment] : [parent, move.uci]);
      ids.push(childId);
    }
  }
  const packed: PackedGame = {
    fen: root.fen,
    headers: tree.headers,
    moves,
    at: Math.max(0, ids.indexOf(currentId)),
  };
  if (root.comment) packed.comment = root.comment;
  return packed;
}

/** The game again, or null when the value is not one: storage can hold anything. */
export function unpackGame(value: unknown): { tree: GameTree; at: string } | null {
  try {
    const { fen, headers, moves, at, comment } = value as PackedGame;
    const start = normalizeFen(fen);
    if (start === null) return null;
    const tree = GameTree.fromFen(start);
    tree.headers = { ...headers };
    if (comment) tree.get(tree.rootId).comment = comment;
    const ids = [tree.rootId];
    for (const [parent, uci, note] of moves) {
      const node = tree.addMove(ids[parent], uci);
      if (!node) return null;
      if (note) node.comment = note;
      ids.push(node.id);
    }
    return { tree, at: ids[at] ?? tree.rootId };
  } catch {
    return null;
  }
}

export function saveEngineOn(on: boolean): void {
  try {
    localStorage.setItem(ENGINE_KEY, on ? 'on' : 'off');
  } catch {
    // The switch works all the same, for this visit.
  }
}

/** Whether the engine was on when the board was last used. Off on the first visit. */
export function readEngineOn(): boolean {
  try {
    return localStorage.getItem(ENGINE_KEY) === 'on';
  } catch {
    return false;
  }
}
