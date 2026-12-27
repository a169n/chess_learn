import { describe, expect, test } from 'vitest';
import type { Puzzle } from './puzzleData';
import {
  type SolverEvent,
  type SolverState,
  fenToSolve,
  isOver,
  lastMoveOf,
  learnerColor,
  movePlayed,
  positionOf,
  resumePuzzle,
  solve,
  startPuzzle,
  waitsForStep,
} from './solver';

function puzzle(fen: string, moves: string): Puzzle {
  return { id: 'aaaaa', fen, moves: moves.split(' '), rating: 800, themes: [] };
}

// Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#.
const TWO_MOVES = puzzle('2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1', 'g8h8 e2e8 c8e8 e1e8');
// One move: 1. … Kh8 and either rook mates; the solution is the one from a1.
const TWO_MATES = puzzle('6k1/5ppp/8/8/8/8/1R3PPP/R5K1 b - - 0 1', 'g8h8 a1a8');
// One move, and not a mate: 1. … Kg7 2. e8=N+ forks the king and the queen. A queen does not.
const KNIGHT = puzzle('6k1/2q1P3/8/8/8/8/8/K7 b - - 0 1', 'g8g7 e7e8n');

const step: SolverEvent = { type: 'step' };
const hint: SolverEvent = { type: 'hint' };
const retry: SolverEvent = { type: 'retry' };
const solution: SolverEvent = { type: 'solution' };
function move(uci: string): SolverEvent {
  const promotion = uci[4] as 'q' | 'n' | undefined;
  return { type: 'move', move: { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion } };
}

function play(from: Puzzle | SolverState, ...events: SolverEvent[]): SolverState {
  return events.reduce(solve, 'phase' in from ? from : startPuzzle(from));
}

const FULL = { solved: true, hinted: false };
const FAILED = { solved: false, hinted: false };

describe('the start', () => {
  test("shows the position before the opponent's move and waits for that move", () => {
    const state = startPuzzle(TWO_MOVES);
    expect(state.phase).toBe('intro');
    expect(positionOf(state)).toBe(TWO_MOVES.fen);
    expect(lastMoveOf(state)).toBeNull();
    expect(state.result).toBeNull();
    expect(waitsForStep(state)).toBe(true);
  });

  test('the learner has the other side', () => {
    expect(learnerColor(TWO_MOVES)).toBe('w');
    expect(learnerColor(puzzle('4k3/8/8/8/8/8/8/4K3 w - - 0 1', ''))).toBe('b');
  });

  test('a puzzle that cannot be played is refused', () => {
    expect(() => startPuzzle(puzzle(TWO_MOVES.fen, 'g8h8 e2e9'))).toThrow(/aaaaa/);
    expect(() => startPuzzle(puzzle('rubbish', 'g8h8 e2e8'))).toThrow(/aaaaa/);
    expect(() => startPuzzle(puzzle(TWO_MOVES.fen, 'g8h8'))).toThrow(/aaaaa/);
  });

  test("the learner cannot move before the opponent's move", () => {
    const state = startPuzzle(TWO_MOVES);
    expect(solve(state, move('e2e8'))).toBe(state);
    expect(solve(state, retry)).toBe(state);
  });

  test("the opponent's move is played by a step", () => {
    const state = play(TWO_MOVES, step);
    expect(state.phase).toBe('solving');
    expect(lastMoveOf(state)?.uci).toBe('g8h8');
    expect(positionOf(state)).toBe('2r4k/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 1 2');
    expect(fenToSolve(TWO_MOVES)).toBe(positionOf(state));
    expect(waitsForStep(state)).toBe(false);
    expect(solve(state, step)).toBe(state);
  });
});

describe('solving', () => {
  test('a right move waits for the reply; the last right move solves the puzzle', () => {
    let state = play(TWO_MOVES, step, move('e2e8'));
    expect(state.phase).toBe('replying');
    expect(state.result).toBeNull();
    expect(waitsForStep(state)).toBe(true);
    expect(solve(state, move('g1f1'))).toBe(state);

    state = solve(state, step);
    expect(state.phase).toBe('solving');
    expect(lastMoveOf(state)?.uci).toBe('c8e8');

    state = solve(state, move('e1e8'));
    expect(state.phase).toBe('solved');
    expect(state.result).toEqual(FULL);
    expect(isOver(state)).toBe(true);
    expect(waitsForStep(state)).toBe(false);
    expect(lastMoveOf(state)?.isCheckmate).toBe(true);
    for (const event of [step, move('g1f1'), hint, solution])
      expect(solve(state, event)).toBe(state);
  });

  test('on the final move any mate is accepted', () => {
    const state = play(TWO_MATES, step, move('b2b8'));
    expect(state.phase).toBe('solved');
    expect(state.result).toEqual(FULL);
    expect(lastMoveOf(state)?.uci).toBe('b2b8');
  });

  test('a move that is not legal changes nothing', () => {
    const state = play(TWO_MOVES, step);
    expect(solve(state, move('e2d8'))).toBe(state);
    const promotion = play(KNIGHT, step);
    expect(solve(promotion, move('e7e8'))).toBe(promotion); // no piece was chosen
  });

  test('the piece of a promotion counts', () => {
    expect(play(KNIGHT, step, move('e7e8q')).phase).toBe('wrong');
    expect(play(KNIGHT, step, move('e7e8n')).phase).toBe('solved');
  });
});

describe('a wrong move', () => {
  const wrong = play(TWO_MOVES, step, move('g1f1'));

  test('fails the puzzle and stays on the board', () => {
    expect(wrong.phase).toBe('wrong');
    expect(wrong.result).toEqual(FAILED);
    expect(lastMoveOf(wrong)?.uci).toBe('g1f1');
    expect(positionOf(wrong)).toMatch(/ b - - /);
    expect(isOver(wrong)).toBe(false);
    expect(waitsForStep(wrong)).toBe(false);
    for (const event of [step, move('e2e8'), hint]) expect(solve(wrong, event)).toBe(wrong);
  });

  test('is taken back by a retry, and the puzzle can be solved from there', () => {
    const again = solve(wrong, retry);
    expect(again.phase).toBe('solving');
    expect(positionOf(again)).toBe(fenToSolve(TWO_MOVES));
    const done = play(again, move('e2e8'), step, move('e1e8'));
    expect(done.phase).toBe('solved');
    expect(done.result).toEqual(FAILED); // solved in the end, but it does not count
  });

  test('fails the puzzle only once', () => {
    const second = play(wrong, retry, move('g1h1'));
    expect(second.phase).toBe('wrong');
    expect(second.result).toBe(wrong.result);
  });

  test('late in the puzzle, a retry keeps the moves before it', () => {
    const late = play(TWO_MOVES, step, move('e2e8'), step, move('g1f1'), retry);
    expect(late.phase).toBe('solving');
    expect(lastMoveOf(late)?.uci).toBe('c8e8');
  });
});

describe('the hint', () => {
  test("can be asked for while the opponent's move is awaited", () => {
    const early = play(TWO_MOVES, hint);
    expect(early).toMatchObject({ phase: 'intro', hintSquare: 'e2', hinted: true });
    expect(solve(early, step)).toMatchObject({ phase: 'solving', hintSquare: 'e2' });
    const reply = play(TWO_MOVES, step, move('e2e8'), hint);
    expect(reply).toMatchObject({ phase: 'replying', hintSquare: 'e1', hinted: true });
    expect(solve(reply, step)).toMatchObject({ phase: 'solving', hintSquare: 'e1' });
  });

  test('names the square of the piece to move until a move is made', () => {
    const state = play(TWO_MOVES, step, hint);
    expect(state.phase).toBe('solving');
    expect(state.hintSquare).toBe('e2');
    expect(solve(state, hint)).toBe(state);
    expect(solve(state, move('e2e8')).hintSquare).toBeNull();
  });

  test('is part of the result, also when it was asked for on an earlier move', () => {
    const state = play(TWO_MOVES, step, hint, move('e2e8'), step, move('e1e8'));
    expect(state.result).toEqual({ solved: true, hinted: true });
  });

  test('after a failure does not change the result', () => {
    const state = play(TWO_MOVES, step, move('g1f1'), retry, hint);
    expect(state.hintSquare).toBe('e2');
    expect(state.result).toEqual(FAILED);
  });
});

describe('the solution', () => {
  test('plays the rest of the line step by step, and the puzzle is failed', () => {
    let state = play(TWO_MOVES, step, solution);
    expect(state.phase).toBe('showing');
    expect(state.result).toEqual(FAILED);
    const played: (string | undefined)[] = [];
    while (waitsForStep(state)) {
      state = solve(state, step);
      played.push(lastMoveOf(state)?.uci);
    }
    expect(played).toEqual(['e2e8', 'c8e8', 'e1e8']);
    expect(state.phase).toBe('shown');
    expect(isOver(state)).toBe(true);
    expect(solve(state, solution)).toBe(state);
  });

  test('after a wrong move goes on from the position before it', () => {
    const state = play(TWO_MOVES, step, move('g1f1'), solution);
    expect(state.phase).toBe('showing');
    expect(positionOf(state)).toBe(fenToSolve(TWO_MOVES));
  });

  test('can be asked for while the opponent is about to move', () => {
    expect(play(TWO_MOVES, solution, step).phase).toBe('showing');
    const reply = play(TWO_MOVES, step, move('e2e8'), solution, step);
    expect(lastMoveOf(reply)?.uci).toBe('c8e8');
    expect(reply.phase).toBe('showing');
  });

  test('the learner cannot move while it plays', () => {
    const state = play(TWO_MOVES, step, solution);
    expect(solve(state, move('e2e8'))).toBe(state);
    expect(solve(state, solution)).toBe(state);
    expect(solve(state, hint)).toBe(state);
  });
});

describe('a retry after the end', () => {
  test.each([
    ['solved', play(TWO_MATES, step, move('a1a8'))],
    ['shown', play(TWO_MATES, step, solution, step)],
    ['still being shown', play(TWO_MOVES, step, solution)],
  ])('starts again from the beginning and keeps the result (%s)', (_, ended) => {
    const again = solve(ended, retry);
    expect(again.phase).toBe('intro');
    expect(positionOf(again)).toBe(ended.puzzle.fen);
    expect(again.result).toBe(ended.result);
    expect(again.hintSquare).toBeNull();
  });

  test('every try after the one that was counted is practice', () => {
    const wrong = play(TWO_MATES, step, move('g1f1'));
    const solved = play(TWO_MATES, step, move('a1a8'));
    expect(wrong.isPractice).toBe(false);
    expect(solved.isPractice).toBe(false);
    expect(play(wrong, retry).isPractice).toBe(true);
    expect(play(solved, retry).isPractice).toBe(true);
    expect(play(solved, retry, step, move('a1a8')).isPractice).toBe(true);
    // The solution after a wrong move belongs to the same try.
    expect(play(wrong, solution, step).isPractice).toBe(false);
  });

  test('a second attempt never changes the result', () => {
    const solved = play(TWO_MATES, step, move('a1a8'));
    expect(play(solved, retry, step, move('g1f1')).result).toBe(solved.result);
    const failed = play(TWO_MATES, step, solution, step);
    expect(play(failed, retry, step, move('a1a8')).result).toBe(failed.result);
  });
});

describe('movePlayed', () => {
  test('is the move that a change put on the board', () => {
    const start = startPuzzle(TWO_MOVES);
    const intro = solve(start, step);
    expect(movePlayed(start, intro)?.uci).toBe('g8h8');
    const wrong = solve(intro, move('g1f1'));
    expect(movePlayed(intro, wrong)?.uci).toBe('g1f1');
    const right = solve(intro, move('e2e8'));
    expect(movePlayed(intro, right)?.uci).toBe('e2e8');
  });

  test('is null when nothing was played: a hint, a move taken back, another puzzle', () => {
    const solving = play(TWO_MOVES, step);
    const wrong = solve(solving, move('g1f1'));
    expect(movePlayed(solving, solve(solving, hint))).toBeNull();
    expect(movePlayed(wrong, solve(wrong, retry))).toBeNull();
    expect(movePlayed(wrong, solve(wrong, solution))).toBeNull();
    expect(movePlayed(startPuzzle(TWO_MOVES), play(TWO_MATES, step))).toBeNull();
  });
});

describe('resumePuzzle', () => {
  const nothing = { hinted: false, result: null, end: null, isPractice: false };

  test('an unfinished puzzle starts again, with the hint and the result it had', () => {
    expect(resumePuzzle(TWO_MOVES, nothing)).toEqual(startPuzzle(TWO_MOVES));
    const state = resumePuzzle(TWO_MOVES, { ...nothing, hinted: true, result: FAILED });
    expect(state).toMatchObject({ phase: 'intro', hinted: true, result: FAILED, moves: [] });
    // The page was left after the try that was counted.
    expect(state.isPractice).toBe(true);
    const solved = play(state, step, move('e2e8'), step, move('e1e8'));
    expect(solved).toMatchObject({ phase: 'solved', result: FAILED });
  });

  test('a finished one stands at its end and can be tried again', () => {
    const ended = { ...nothing, result: FULL, end: 'solved' as const };
    const state = resumePuzzle(TWO_MOVES, ended);
    expect(isOver(state)).toBe(true);
    expect(positionOf(state)).toBe(state.solution.at(-1)?.fen);
    expect(state.isPractice).toBe(false);
    expect(resumePuzzle(TWO_MOVES, { ...ended, isPractice: true }).isPractice).toBe(true);
    expect(play(state, retry)).toMatchObject({ phase: 'intro', result: FULL });
  });

  test('an end without a result is not believed', () => {
    expect(resumePuzzle(TWO_MOVES, { ...nothing, end: 'solved' }).phase).toBe('intro');
  });
});
