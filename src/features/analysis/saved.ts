// What the analysis board remembers. The game on the board, with its variations, is kept
// for the tab (sessionStorage): it is there again after a reload, after a visit to another
// page and in the other language. Whether the engine is on is kept for the browser
// (localStorage). Without storage the board works and remembers nothing.
import { GameTree, normalizeFen } from '@/chess';

const SCREEN_KEY = 'cl.analysis.current';
const ENGINE_KEY = 'cl.analysis.engine';

/** A game as plain data. PGN will not do: the chess core writes no variations. */
export interface PackedGame {
  fen: string;
  headers: Record<string, string>;
  /** Each move behind the one it follows: that one's place (0 is the start), the move, its comment. */
  moves: [parent: number, uci: string, comment?: string][];
  /** The place of the move the board stands on. */
  at: number;
  /** The comment before the first move. */
  comment?: string;
}

export interface SavedScreen {
  game: PackedGame;
  orientation: 'white' | 'black';
  /**
   * The position the address asked for when this game began, as it was written there; null
   * without one, and for a game that was put on the board later. It tells whether the game
   * belongs to an address the learner comes back to.
   */
  asked: string | null;
}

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

export function saveScreen(screen: SavedScreen): void {
  try {
    sessionStorage.setItem(SCREEN_KEY, JSON.stringify(screen));
  } catch {
    // Storage is missing, blocked or full: a reload starts afresh.
  }
}

/** What `saveScreen` kept. The game in it is only as good as storage is: see `unpackGame`. */
export function readScreen(): SavedScreen | null {
  try {
    return JSON.parse(sessionStorage.getItem(SCREEN_KEY) ?? 'null') as SavedScreen | null;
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
