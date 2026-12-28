// The rules of a game against the computer, apart from the screen: when it is over and
// who has won, what "Take back" removes, how a game is kept while it is played, and how
// a finished one is saved. Nothing here touches the page, the storage or the engine.
//
// The game itself is a `GameTree` with a main line only: a move is played at its end, and
// what is taken back is removed.
import {
  GameTree,
  isPromotion,
  legalDests,
  positionStatus,
  type Color,
  type Ending,
  type TreeNode,
} from '@/chess';
import type { StoredGame } from '@/storage';
import { isLevel, type Side } from './choices';
import { countsOf, keptOf, readAsked, readOpen, type Asked, type Open } from './sure';

/** What is settled when a game starts, and whether the learner has given it up. */
export interface GameSetup {
  id: string;
  /** 1 to 8. */
  level: number;
  /** The learner's side. */
  learner: Side;
  evalBar: boolean;
  startedAt: number;
  resigned?: boolean;
}

export type EndReason =
  'checkmate' | 'stalemate' | 'insufficient' | 'threefold' | 'fifty-move' | 'resignation';

export interface Outcome {
  reason: EndReason;
  /** null for a draw. */
  winner: Side | null;
}

const SIDES: Record<Color, Side> = { w: 'white', b: 'black' };

export function sideOf(color: Color): Side {
  return SIDES[color];
}

export function otherSide(side: Side): Side {
  return side === 'white' ? 'black' : 'white';
}

/** The position the game stands at: the end of its main line. */
export function liveNode(tree: GameTree): TreeNode {
  return tree.mainline().at(-1) ?? tree.get(tree.rootId);
}

/** Every legal move in UCI form; a promotion comes once for each piece. */
export function legalUciMoves(fen: string): string[] {
  return [...legalDests(fen)].flatMap(([from, squares]) =>
    squares.flatMap((to) =>
      isPromotion(fen, from, to)
        ? ['q', 'r', 'b', 'n'].map((piece) => from + to + piece)
        : [from + to],
    ),
  );
}

/** How the game has ended, or null while it goes on. A draw that could be claimed is one. */
export function outcomeOf(tree: GameTree, setup: GameSetup): Outcome | null {
  const node = liveNode(tree);
  const status = positionStatus(node.fen);
  if (status.isCheckmate) {
    return { reason: 'checkmate', winner: otherSide(sideOf(status.turn)) };
  }
  if (status.isStalemate) return { reason: 'stalemate', winner: null };
  if (status.isInsufficientMaterial) return { reason: 'insufficient', winner: null };
  const draw = tree.drawByRule(node.id);
  if (draw) return { reason: draw, winner: null };
  if (setup.resigned) return { reason: 'resignation', winner: otherSide(setup.learner) };
  return null;
}

/** The same for the marks at the kings on the board. */
export function endingFor({ reason, winner }: Outcome): Ending {
  if (winner !== null) {
    return {
      winner: winner === 'white' ? 'w' : 'b',
      reason: reason === 'checkmate' ? 'checkmate' : 'resigned',
    };
  }
  return { winner, reason: reason === 'stalemate' ? 'stalemate' : 'draw' };
}

/** What an outcome means for the learner, and how PGN writes it. */
export function resultFor(
  { winner }: Outcome,
  learner: Side,
): { result: 'won' | 'lost' | 'drawn'; pgn: string } {
  if (winner === null) return { result: 'drawn', pgn: '1/2-1/2' };
  return {
    result: winner === learner ? 'won' : 'lost',
    pgn: winner === 'white' ? '1-0' : '0-1',
  };
}

/**
 * The move that "Take back" removes together with what follows it: the last one the
 * learner played. The computer's reply, when there is one, goes with it. null when the
 * learner has not moved yet.
 */
export function takeBackFrom(tree: GameTree, learner: Side): string | null {
  const last = tree
    .mainline()
    .findLast((node) => node.move !== null && sideOf(node.move.color) === learner);
  return last?.id ?? null;
}

/** The names of the players in the language of the page. */
export interface Names {
  learner: string;
  computer: (level: number) => string;
}

export function playersOf(setup: GameSetup, names: Names): Record<Side, string> {
  const computer = names.computer(setup.level);
  return setup.learner === 'white'
    ? { white: names.learner, black: computer }
    : { white: computer, black: names.learner };
}

/** The day as PGN writes it, by the learner's own calendar. */
function pgnDate(time: number): string {
  const day = new Date(time);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${day.getFullYear()}.${two(day.getMonth() + 1)}.${two(day.getDate())}`;
}

/** The help the learner had, for whoever reads the game elsewhere. Only where Tai has asked. */
function assistance(hints: number, asked: Asked[]): Record<string, string> {
  if (asked.length === 0) return {};
  const { back } = countsOf(asked);
  const all = [
    hints > 0 && `hints ${hints}`,
    `questions ${asked.length}`,
    back > 0 && `taken back ${back}`,
  ];
  return { Assistance: all.filter(Boolean).join(', ') };
}

/** A finished game as it is saved for the review page. */
export function toStoredGame(finished: {
  tree: GameTree;
  setup: GameSetup;
  outcome: Outcome;
  names: Names;
  hints: number;
  asked: Asked[];
  now: number;
}): StoredGame {
  const { tree, setup, outcome, names, hints, asked, now } = finished;
  const { white, black } = playersOf(setup, names);
  const { pgn: result } = resultFor(outcome, setup.learner);
  tree.headers = {
    White: white,
    Black: black,
    Result: result,
    Date: pgnDate(setup.startedAt),
    // A mate, a resignation or a draw, as Lichess writes it: no clock runs here.
    Termination: 'Normal',
    ...assistance(hints, asked),
  };
  return {
    id: setup.id,
    pgn: tree.toPgn(),
    white,
    black,
    result,
    source: 'play',
    createdAt: now,
    meta: {
      level: setup.level,
      learner: setup.learner,
      reason: outcome.reason,
      hints,
      ...(asked.length > 0 && { sure: keptOf(asked) }),
    },
  };
}

/** A game with what belongs to it, as it is kept while it is played. */
export interface CurrentGame {
  setup: GameSetup;
  tree: GameTree;
  /** How many hints the learner has had. */
  hints: number;
  /** What Tai has asked with "Are you sure?" so far. */
  asked: Asked[];
  /** The question about the last move, which waits for its answer. */
  open: Open | null;
}

export function writeGame({ setup, tree, hints, asked, open }: CurrentGame): string {
  const moves = tree.mainline().map((node) => node.move?.uci);
  const sure = { ...(asked.length > 0 && { asked }), ...(open && { open }) };
  return JSON.stringify({ ...setup, hints, ...sure, moves });
}

/** Reads what `writeGame` wrote. null for anything that is not a game that can be played on. */
export function readGame(text: string | null): CurrentGame | null {
  let found: Record<string, unknown> | null;
  try {
    found = JSON.parse(text ?? 'null');
  } catch {
    return null;
  }
  const { id, level, learner, evalBar, startedAt, resigned, hints, moves, asked, open } =
    found ?? {};
  if (typeof id !== 'string' || !isLevel(level)) return null;
  if (learner !== 'white' && learner !== 'black') return null;
  if (typeof startedAt !== 'number' || !Array.isArray(moves)) return null;

  const tree = GameTree.fromFen();
  let at = tree.rootId;
  for (const move of moves) {
    const node = typeof move === 'string' ? tree.addMove(at, move) : null;
    if (!node) return null;
    at = node.id;
  }
  const setup: GameSetup = { id, level, learner, evalBar: evalBar === true, startedAt };
  if (resigned === true) setup.resigned = true;
  // A question is about the learner's own move.
  const { move } = liveNode(tree);
  const isOwn = move !== null && sideOf(move.color) === learner;
  return {
    setup,
    tree,
    hints: typeof hints === 'number' ? hints : 0,
    asked: readAsked(asked),
    open: isOwn ? readOpen(open) : null,
  };
}
