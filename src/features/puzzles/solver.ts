// Solving one puzzle, as a state machine without a clock, a board or a database. `solve` is a
// reducer: `solve(state, event)` gives the next state, and the very same object when the event
// means nothing in that state, so a late click or timer does no harm.
//
//   intro ──step──▶ solving ──right move──▶ replying ──step──▶ solving … ──last move──▶ solved
//                   solving ──wrong move──▶ wrong ──retry──▶ solving
//   intro, solving, replying, wrong ──solution──▶ showing ──step──▶ showing … ──▶ shown
//   solved, showing, shown ──retry──▶ intro
//
// A puzzle of the learner's own mistakes (`puzzle.own`) has two things more. A first move that is
// good and not the best stands for a moment and goes back by itself (phase `near`): it counts for
// nothing. And behind the solution the moves go on by themselves until there is what was promised.
//
// trainer.ts holds the state and passes the events on; PuzzleScreen.tsx shows it and sends
// `step` after `stepDelay` for as long as `waitsForStep` says so.
//
// A wrong move stays on the board (phase `wrong`) until the learner takes it back with `retry`
// or asks for the `solution`. The result is set once, by the first wrong move, the first look
// at the solution or the last right move, and it outlives every retry. In phase `solved` it
// may therefore say `solved: false`: solved in the end, after a mistake.
//
// The puzzles in the site's files have all been played through. `startPuzzle` throws on one
// that cannot be played.
import {
  type Color,
  type MoveInput,
  type MoveResult,
  type Square,
  applyMove,
  turnOf,
} from '@/chess';
import type { Puzzle } from './puzzleData';
import type { PuzzleResult } from './rating';

/** How long a move that plays itself keeps the learner waiting. */
export const STEP_DELAY_MS = 500;

/** The same while the solution is shown: long enough to take each move in. */
export const SHOW_DELAY_MS = 900;

/** How long a good move that is not the best stands before it goes back. */
export const NEAR_DELAY_MS = 800;

export type SolverPhase =
  /** The position before the opponent's first move, which a `step` plays. */
  | 'intro'
  /** The learner is to move. */
  | 'solving'
  /** The learner's move was right; a `step` plays the opponent's answer. */
  | 'replying'
  /** The learner's move was wrong and stands on the board. */
  | 'wrong'
  /** It was good, but there is a better one; a `step` takes it back. */
  | 'near'
  /** The learner has found the last move. */
  | 'solved'
  /** The solution is being played, one move for each `step`. */
  | 'showing'
  /** The solution has been played to its end. */
  | 'shown';

export interface SolverState {
  readonly puzzle: Puzzle;
  readonly phase: SolverPhase;
  /** Every move of the puzzle, the opponent's first one included (`san` is for display). */
  readonly solution: readonly MoveResult[];
  /** The moves behind the solution that play themselves. None after another right move. */
  readonly rest: readonly MoveResult[];
  /** The right moves that have been played. The last may be another mate than the solution's. */
  readonly moves: readonly MoveResult[];
  /** The move that stands on the board in the phases `wrong` and `near`. */
  readonly wrongMove: MoveResult | null;
  /** The last good move that was not the best, until something else is done. */
  readonly nearMove: MoveResult | null;
  /** The square of the piece to move, once the learner has asked for a hint. */
  readonly hintSquare: Square | null;
  /** Whether a hint was asked for at any time since the puzzle was started. */
  readonly hinted: boolean;
  /** How the puzzle counts. null until that is decided; never changed afterwards. */
  readonly result: PuzzleResult | null;
  /** This try began after the result was set: it is for practice and counts for nothing. */
  readonly isPractice: boolean;
}

export type SolverEvent =
  /** The next move that plays itself: see `waitsForStep`. */
  | { type: 'step' }
  /** The learner's move, as the board reports it. */
  | { type: 'move'; move: MoveInput }
  | { type: 'hint' }
  /** Takes a wrong move back; after the end, or during the solution, starts the puzzle again. */
  | { type: 'retry' }
  | { type: 'solution' };

function playThrough(puzzle: Puzzle): MoveResult[] {
  const played: MoveResult[] = [];
  for (const uci of puzzle.moves) {
    const move = applyMove(played.at(-1)?.fen ?? puzzle.fen, uci);
    if (!move) throw new Error(`Puzzle ${puzzle.id}: ${uci} cannot be played`);
    played.push(move);
  }
  // The learner has the last word, and at least one.
  if (played.length < 2 || played.length % 2 !== 0) {
    throw new Error(`Puzzle ${puzzle.id} does not end with a move of the learner's`);
  }
  return played;
}

/** As far as they can be played: they are only shown. */
function playRest({ own }: Puzzle, solution: MoveResult[]): MoveResult[] {
  const rest: MoveResult[] = [];
  for (const uci of own?.rest ?? []) {
    const move = applyMove((rest.at(-1) ?? solution.at(-1)!).fen, uci);
    if (!move) break;
    rest.push(move);
  }
  return rest;
}

export function startPuzzle(puzzle: Puzzle): SolverState {
  const solution = playThrough(puzzle);
  return {
    puzzle,
    phase: 'intro',
    solution,
    rest: playRest(puzzle, solution),
    moves: [],
    wrongMove: null,
    nearMove: null,
    hintSquare: null,
    hinted: false,
    result: null,
    isPractice: false,
  };
}

/**
 * A puzzle that was on the board before the page was left. Its result and its hint still
 * count. One that had ended stands at its end; any other starts again.
 */
export function resumePuzzle(
  puzzle: Puzzle,
  before: {
    hinted: boolean;
    result: PuzzleResult | null;
    end: 'solved' | 'shown' | null;
    isPractice: boolean;
  },
): SolverState {
  const { hinted, result, end, isPractice } = before;
  const start = { ...startPuzzle(puzzle), hinted, result };
  const moves = [...start.solution, ...start.rest];
  if (end && result) return { ...start, phase: end, moves, isPractice };
  return { ...start, isPractice: result !== null };
}

export function solve(state: SolverState, event: SolverEvent): SolverState {
  switch (event.type) {
    case 'step':
      return waitsForStep(state) ? playNext(state) : state;
    case 'move':
      return state.phase === 'solving' ? tryMove(state, event.move) : state;
    case 'hint': {
      if (state.phase === 'near') return solve(playNext(state), event);
      const { phase } = state;
      if (state.hintSquare || !['intro', 'solving', 'replying'].includes(phase)) return state;
      // While the opponent's move is awaited the learner's is the one after it. That piece
      // stands on its square already: it is there to move next.
      const next = state.moves.length + (phase === 'solving' ? 0 : 1);
      return { ...state, hintSquare: state.solution[next].from, nearMove: null, hinted: true };
    }
    case 'retry':
      return retry(state);
    case 'solution':
      if (state.phase === 'showing' || isOver(state)) return state;
      return {
        ...state,
        phase: 'showing',
        wrongMove: null,
        nearMove: null,
        hintSquare: null,
        result: state.result ?? { solved: false, hinted: state.hinted },
      };
  }
}

function playNext(state: SolverState): SolverState {
  if (state.phase === 'near') {
    return { ...state, phase: 'solving', wrongMove: null, nearMove: state.wrongMove };
  }
  const all = [...state.solution, ...state.rest];
  const moves = [...state.moves, all[state.moves.length]];
  if (state.phase === 'solved') return { ...state, moves };
  if (state.phase !== 'showing') return { ...state, phase: 'solving', moves };
  return { ...state, phase: moves.length === all.length ? 'shown' : 'showing', moves };
}

function tryMove(state: SolverState, input: MoveInput): SolverState {
  const move = applyMove(positionOf(state), input);
  if (!move) return state;
  const { own } = state.puzzle;
  const isFirst = state.moves.length === 1;
  const isSolution = move.uci === state.solution[state.moves.length].uci;
  // Another right first move ends the puzzle: its line is not known.
  const isAlso = isFirst && !isSolution && !!own?.right.includes(move.uci);
  const isFinal = isAlso || state.moves.length === state.solution.length - 1;
  const isRight = isSolution || isAlso || (isFinal && move.isCheckmate);
  if (!isRight && isFirst && own?.near.includes(move.uci)) {
    return { ...state, phase: 'near', wrongMove: move, nearMove: null };
  }
  if (!isRight) {
    return {
      ...state,
      phase: 'wrong',
      wrongMove: move,
      nearMove: null,
      hintSquare: null,
      result: state.result ?? { solved: false, hinted: state.hinted },
    };
  }
  const moves = [...state.moves, move];
  if (!isFinal) return { ...state, phase: 'replying', moves, nearMove: null, hintSquare: null };
  return {
    ...state,
    phase: 'solved',
    moves,
    rest: isSolution ? state.rest : [],
    nearMove: null,
    hintSquare: null,
    result: state.result ?? { solved: true, hinted: state.hinted },
  };
}

function retry(state: SolverState): SolverState {
  // What can be tried again has its result.
  if (state.phase === 'wrong') {
    return { ...state, phase: 'solving', wrongMove: null, isPractice: true };
  }
  if (state.phase !== 'showing' && !isOver(state)) return state;
  const rest = playRest(state.puzzle, [...state.solution]);
  return { ...state, phase: 'intro', moves: [], rest, hintSquare: null, isPractice: true };
}

/**
 * The state after a `retry` when the puzzle is due once more: this try counts. One that had come
 * further than its first move begins at the beginning.
 */
export function asNewTry(state: SolverState): SolverState {
  if (state.moves.length > 1) return startPuzzle(state.puzzle);
  return { ...state, result: null, hinted: false, isPractice: false };
}

/** Whether a move plays itself next: send `step` after `stepDelay`. */
export function waitsForStep({ phase, moves, solution, rest }: SolverState): boolean {
  if (phase === 'solved') return moves.length < solution.length + rest.length && rest.length > 0;
  return ['intro', 'replying', 'showing', 'near'].includes(phase);
}

/** Whether the last move on the board is one of those that go on behind the solution. */
export const isPastEnd = ({ moves, solution }: SolverState): boolean =>
  moves.length > solution.length;

/** How long to wait before that `step`, in milliseconds. */
export function stepDelay({ phase }: SolverState): number {
  if (phase === 'near') return NEAR_DELAY_MS;
  return phase === 'showing' || phase === 'solved' ? SHOW_DELAY_MS : STEP_DELAY_MS;
}

/** Whether the puzzle has ended: time for its themes, its rating and "Next". */
export function isOver({ phase }: SolverState): boolean {
  return phase === 'solved' || phase === 'shown';
}

/** The move the board highlights. null before the opponent's first move. */
export function lastMoveOf(state: SolverState): MoveResult | null {
  return state.wrongMove ?? state.moves.at(-1) ?? null;
}

/** The position on the board. */
export function positionOf(state: SolverState): string {
  return lastMoveOf(state)?.fen ?? state.puzzle.fen;
}

/** The side the learner plays, which stands at the bottom. */
export function learnerColor(puzzle: Puzzle): Color {
  // The position is the one before the opponent's move.
  return turnOf(puzzle.fen) === 'w' ? 'b' : 'w';
}

/**
 * The position the learner has to solve, after the opponent's first move: the one to open on
 * the analysis board. It is written by the chess core, so the engine may have it.
 */
export function fenToSolve(puzzle: Puzzle): string {
  return applyMove(puzzle.fen, puzzle.moves[0])?.fen ?? puzzle.fen;
}

/**
 * The move that a change of the state has put on the board, for its sound; null when it has
 * put none there: after a hint, when a wrong move is taken back, when another puzzle starts.
 */
export function movePlayed(before: SolverState, after: SolverState): MoveResult | null {
  if (before.puzzle !== after.puzzle) return null;
  if (after.wrongMove !== before.wrongMove) return after.wrongMove;
  return after.moves.length > before.moves.length ? lastMoveOf(after) : null;
}
