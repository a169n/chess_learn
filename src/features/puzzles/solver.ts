// Solving one puzzle, as a state machine without a clock, a board or a database. `solve` is a
// reducer: `solve(state, event)` gives the next state, and the very same object when the event
// means nothing in that state, so a late click or timer does no harm.
//
//   intro ──step──▶ solving ──right move──▶ replying ──step──▶ solving … ──last move──▶ solved
//                   solving ──wrong move──▶ wrong ──retry──▶ solving
//   intro, solving, replying, wrong ──solution──▶ showing ──step──▶ showing … ──▶ shown
//   solved, showing, shown ──retry──▶ intro
//
// How a screen uses it:
//
//     const [state, setState] = useState(() => startPuzzle(puzzle));
//     function dispatch(event: SolverEvent) {
//       const next = solve(state, event);
//       const move = movePlayed(state, next);
//       if (move) playSound(soundFor(move));
//       // The puzzle has just been decided: record it, once (recordResult in rating.ts).
//       if (!state.result && next.result && !used.has(puzzle.id)) …
//       setState(next);
//     }
//     useEffect(() => {
//       if (!waitsForStep(state)) return;
//       const timer = window.setTimeout(() => dispatch({ type: 'step' }), STEP_DELAY_MS);
//       return () => window.clearTimeout(timer);
//     }, [state]);                                // any change of the state starts it anew
//
//     <Board fen={positionOf(state)} lastMove={lastMoveOf(state)} promotion="ask"
//       orientation={learnerColor(puzzle)} dests={legalDests(positionOf(state))}
//       movable={state.phase === 'solving' ? learnerColor(puzzle) : 'none'}
//       onMove={(move) => dispatch({ type: 'move', move })} />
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

export type SolverPhase =
  /** The position before the opponent's first move, which a `step` plays. */
  | 'intro'
  /** The learner is to move. */
  | 'solving'
  /** The learner's move was right; a `step` plays the opponent's answer. */
  | 'replying'
  /** The learner's move was wrong and stands on the board. */
  | 'wrong'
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
  /** The right moves that have been played. The last may be another mate than the solution's. */
  readonly moves: readonly MoveResult[];
  /** The wrong move that stands on the board in phase `wrong`. */
  readonly wrongMove: MoveResult | null;
  /** The square of the piece to move, once the learner has asked for a hint. */
  readonly hintSquare: Square | null;
  /** Whether a hint was asked for at any time since the puzzle was started. */
  readonly hinted: boolean;
  /** How the puzzle counts. null until that is decided; never changed afterwards. */
  readonly result: PuzzleResult | null;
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

export function startPuzzle(puzzle: Puzzle): SolverState {
  return {
    puzzle,
    phase: 'intro',
    solution: playThrough(puzzle),
    moves: [],
    wrongMove: null,
    hintSquare: null,
    hinted: false,
    result: null,
  };
}

/**
 * A puzzle that was on the board before the page was left. Its result and its hint still
 * count. One that had ended stands at its end; any other starts again.
 */
export function resumePuzzle(
  puzzle: Puzzle,
  before: { hinted: boolean; result: PuzzleResult | null; end: 'solved' | 'shown' | null },
): SolverState {
  const { hinted, result, end } = before;
  const start = { ...startPuzzle(puzzle), hinted, result };
  return end && result ? { ...start, phase: end, moves: start.solution } : start;
}

export function solve(state: SolverState, event: SolverEvent): SolverState {
  switch (event.type) {
    case 'step':
      return waitsForStep(state) ? playNext(state) : state;
    case 'move':
      return state.phase === 'solving' ? tryMove(state, event.move) : state;
    case 'hint': {
      if (state.phase !== 'solving' || state.hintSquare) return state;
      const { from } = state.solution[state.moves.length];
      return { ...state, hintSquare: from, hinted: true };
    }
    case 'retry':
      return retry(state);
    case 'solution':
      if (state.phase === 'showing' || isOver(state)) return state;
      return {
        ...state,
        phase: 'showing',
        wrongMove: null,
        hintSquare: null,
        result: state.result ?? { solved: false, hinted: state.hinted },
      };
  }
}

function playNext(state: SolverState): SolverState {
  const moves = [...state.moves, state.solution[state.moves.length]];
  if (state.phase !== 'showing') return { ...state, phase: 'solving', moves };
  return { ...state, phase: moves.length === state.solution.length ? 'shown' : 'showing', moves };
}

function tryMove(state: SolverState, input: MoveInput): SolverState {
  const move = applyMove(positionOf(state), input);
  if (!move) return state;
  const isFinal = state.moves.length === state.solution.length - 1;
  const isRight =
    move.uci === state.solution[state.moves.length].uci || (isFinal && move.isCheckmate);
  if (!isRight) {
    return {
      ...state,
      phase: 'wrong',
      wrongMove: move,
      hintSquare: null,
      result: state.result ?? { solved: false, hinted: state.hinted },
    };
  }
  const moves = [...state.moves, move];
  if (!isFinal) return { ...state, phase: 'replying', moves, hintSquare: null };
  return {
    ...state,
    phase: 'solved',
    moves,
    hintSquare: null,
    result: state.result ?? { solved: true, hinted: state.hinted },
  };
}

function retry(state: SolverState): SolverState {
  if (state.phase === 'wrong') return { ...state, phase: 'solving', wrongMove: null };
  if (state.phase !== 'showing' && !isOver(state)) return state;
  return { ...state, phase: 'intro', moves: [], hintSquare: null };
}

/** Whether a move plays itself next: send `step` after STEP_DELAY_MS. */
export function waitsForStep({ phase }: SolverState): boolean {
  return phase === 'intro' || phase === 'replying' || phase === 'showing';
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
