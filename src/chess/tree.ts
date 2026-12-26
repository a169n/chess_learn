// A game as a tree of positions: the first move at every node is the main line, the other
// moves are variations. The tree is changed in place and tells nobody; a component that
// shows it has to redraw itself after `addMove` or `remove`.
import { epdOf } from './openings';
import { readGame } from './pgn';
import { applyMove, fenFields, normalizeFen, positionStatus, START_FEN } from './rules';
import type { MoveInput, MoveResult } from './types';

export interface TreeNode {
  /** Unique within its tree and never used again there. */
  id: string;
  /** null for the root. */
  parentId: string | null;
  /** The moves played from here; the first one continues the main line. */
  children: string[];
  /**
   * The number of half-moves from the start of the game to this position, so that an odd
   * ply is a move by White and `moveNumberLabel(ply)` is its number. The root of a game
   * from the usual position has ply 0; a root from a FEN takes it from the FEN.
   */
  ply: number;
  /** The position after `move`. */
  fen: string;
  /** The move that led here; null for the root. */
  move: MoveResult | null;
  /** A note on this position: what PGN writes in braces after the move. */
  comment?: string;
}

// The order in which PGN lists its seven standard tags.
const ROSTER = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result'];
const RESULTS = ['1-0', '0-1', '1/2-1/2', '*'];
const LINE_LENGTH = 80;

/** The ply of a position given as FEN: 0 for White's first move, 1 for Black's. */
function plyOf(fen: string): number {
  const [, turn, , , , moveNumber] = fenFields(fen);
  const number = /^\d+$/.test(moveNumber) ? Math.max(1, Number(moveNumber)) : 1;
  return (number - 1) * 2 + (turn === 'b' ? 1 : 0);
}

export class GameTree {
  /**
   * A tree with only its root. A legal position is stored with all six FEN fields, as
   * chess.js writes it; any other text (a drill without kings) is stored as it is given,
   * and no move can be played there. Such a root must not be sent to the engine (see
   * `validateFen`); every other position in a tree may.
   */
  static fromFen(fen: string = START_FEN): GameTree {
    return new GameTree(normalizeFen(fen) ?? (typeof fen === 'string' ? fen.trim() : ''));
  }

  /**
   * The first game of a PGN text: its tags, its main line and the comments on it.
   * Variations are left out. Throws Error('invalid-pgn') when the text is not a game
   * that can be played through.
   */
  static fromPgn(pgn: string): GameTree {
    const game = readGame(pgn);
    if (!game) throw new Error('invalid-pgn');
    const tree = new GameTree(game.startFen);
    tree.headers = { ...game.headers };
    // The result may stand only after the moves: keep it where `toPgn` looks for it.
    if (game.result !== '*' || 'Result' in tree.headers) tree.headers.Result = game.result;
    let node = tree.get(tree.rootId);
    if (game.comment) node.comment = game.comment;
    for (const { move, comment } of game.moves) {
      node = tree.insert(node, move);
      if (comment) node.comment = comment;
    }
    return tree;
  }

  readonly rootId: string;

  /** The PGN tags of the game. `toPgn` writes them; the FEN and SetUp tags it writes itself. */
  headers: Record<string, string> = {};

  private readonly nodes = new Map<string, TreeNode>();
  private created = 0;

  private constructor(fen: string) {
    this.rootId = this.create(null, plyOf(fen), fen, null).id;
  }

  private create(parentId: string | null, ply: number, fen: string, move: MoveResult | null) {
    const node: TreeNode = { id: `n${this.created}`, parentId, children: [], ply, fen, move };
    this.created += 1;
    this.nodes.set(node.id, node);
    return node;
  }

  /** The child of `parent` for this move: the one that is there, or a new one. */
  private insert(parent: TreeNode, move: MoveResult): TreeNode {
    for (const id of parent.children) {
      const child = this.get(id);
      if (child.move?.uci === move.uci) return child;
    }
    const node = this.create(parent.id, parent.ply + 1, move.fen, move);
    parent.children.push(node.id);
    return node;
  }

  /** The node with this id. Throws Error('unknown-node') when the tree does not hold it. */
  get(id: string): TreeNode {
    const node = this.nodes.get(id);
    if (!node) throw new Error('unknown-node');
    return node;
  }

  /**
   * Plays a move from a node and returns the node it leads to. A move that was played
   * there before leads to the same node again; a first move becomes the main line, later
   * ones variations. null when the move is not legal or the parent is not in the tree.
   */
  addMove(parentId: string, move: MoveInput | string): TreeNode | null {
    const parent = this.nodes.get(parentId);
    if (!parent) return null;
    const played = applyMove(parent.fen, move);
    return played ? this.insert(parent, played) : null;
  }

  /** The main line, without the root. */
  mainline(): TreeNode[] {
    const line: TreeNode[] = [];
    let node = this.get(this.rootId);
    while (node.children.length > 0) {
      node = this.get(node.children[0]);
      line.push(node);
    }
    return line;
  }

  /** The nodes from the first move to `id`, both included; the root is left out. */
  pathTo(id: string): TreeNode[] {
    const path: TreeNode[] = [];
    let node = this.nodes.get(id);
    while (node && node.parentId !== null) {
      path.unshift(node);
      node = this.nodes.get(node.parentId);
    }
    return path;
  }

  /** Whether the node is the root or lies on the main line. */
  isOnMainline(id: string): boolean {
    let node = this.nodes.get(id);
    if (!node) return false;
    while (node.parentId !== null) {
      const parent: TreeNode = this.get(node.parentId);
      if (parent.children[0] !== node.id) return false;
      node = parent;
    }
    return true;
  }

  /**
   * Removes a node and everything after it. When it was the main move, the next variation
   * becomes the main line. The root cannot be removed: asking for that changes nothing.
   */
  remove(id: string): void {
    const node = this.nodes.get(id);
    if (!node || node.parentId === null) return;
    const parent = this.get(node.parentId);
    parent.children = parent.children.filter((child) => child !== id);
    const doomed = [node];
    for (const next of doomed) {
      this.nodes.delete(next.id);
      doomed.push(...next.children.map((child) => this.get(child)));
    }
  }

  /**
   * Whether the game can be claimed as a draw at this node: 'threefold' when its position
   * has come up for the third time on the way from the root, 'fifty-move' after fifty
   * moves by each side without a capture or a pawn move. The other ways a game ends
   * (checkmate, stalemate, too little material) are in `positionStatus`.
   */
  drawByRule(id: string): 'threefold' | 'fifty-move' | null {
    const node = this.nodes.get(id);
    if (!node) return null;
    const position = epdOf(node.fen);
    let seen = 0;
    for (let at: TreeNode | undefined = node; at; at = this.nodes.get(at.parentId ?? '')) {
      if (epdOf(at.fen) === position) seen += 1;
    }
    if (seen >= 3) return 'threefold';
    // A move that gives checkmate wins, even as the hundredth half-move.
    const quietHalfMoves = Number(fenFields(node.fen)[4]);
    if (quietHalfMoves >= 100 && !positionStatus(node.fen).isCheckmate) return 'fifty-move';
    return null;
  }

  /**
   * The game as PGN: the tags, the main line with its comments, and the result (the
   * Result tag, or '*'). Variations are not written. A starting position other than the
   * usual one is written as SetUp and FEN tags.
   */
  toPgn(): string {
    const root = this.get(this.rootId);
    const own = Object.entries(this.headers).filter(
      ([name]) => !['fen', 'setup'].includes(name.toLowerCase()),
    );
    const tags = [
      ...ROSTER.flatMap((name) => own.filter(([tag]) => tag === name)),
      ...own.filter(([name]) => !ROSTER.includes(name)),
    ];
    if (root.fen !== START_FEN) tags.push(['SetUp', '1'], ['FEN', root.fen]);

    const words: string[] = [];
    /** Writes a comment, if there is one to write, and says whether it did. */
    const addComment = (comment: string | undefined): boolean => {
      // A comment cannot hold braces: it ends at the first closing one.
      const text = (comment ?? '').replaceAll('{', '(').replaceAll('}', ')').trim();
      if (text) words.push(...`{${text}}`.split(/\s+/));
      return text !== '';
    };
    addComment(root.comment);
    // Black's move carries its number at the start of the game and after a comment.
    let numberNext = true;
    for (const node of this.mainline()) {
      if (node.ply % 2 === 1) words.push(`${(node.ply + 1) / 2}.`);
      else if (numberNext) words.push(`${node.ply / 2}...`);
      words.push(node.move?.san ?? '');
      numberNext = addComment(node.comment);
    }
    words.push(RESULTS.includes(this.headers.Result) ? this.headers.Result : '*');

    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      if (line && line.length + 1 + word.length > LINE_LENGTH) {
        lines.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    lines.push(line);

    const tagLines = tags.map(([name, value]) => {
      const text = String(value).replace(/\s+/g, ' ').replace(/[\\"]/g, '\\$&');
      return `[${name} "${text}"]`;
    });
    return [...tagLines, ...(tagLines.length > 0 ? [''] : []), ...lines].join('\n');
  }
}
