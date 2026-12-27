import { describe, expect, test } from 'vitest';
import type { Lesson, Step, Text } from '@/content/lessons/schema';
import {
  canContinue,
  canSkip,
  lessonReducer,
  openLesson,
  progressOf,
  starsFor,
  starsOf,
  type LessonAction,
  type LessonState,
  type StepState,
} from './player';

const say = (en: string): Text => ({ en, ru: `${en} (ru)` });

const EXPLAIN: Step = { type: 'explain', text: say('Read this') };
/** White can play Rxe5 (right), Re4 (its own text) and more; nothing is mate. */
const MOVE: Step = {
  type: 'move',
  board: { fen: '1r6/5pkp/6p1/4n3/8/7P/5PP1/4R1K1 w - - 0 1' },
  prompt: say('Take the knight'),
  accept: ['Rxe5'],
  wrong: [{ move: 'Re4', text: say('One short') }],
  hint: say('Same file'),
  success: say('Taken'),
};
/** Two rooks: Ra8 is the answer, and Rb8 is mate as well. */
const MATE: Step = {
  type: 'move',
  board: { fen: '6k1/5ppp/8/8/8/8/1R3PPP/R5K1 w - - 0 1' },
  prompt: say('Mate'),
  accept: ['Ra8#'],
  anyMate: true,
  success: say('Mate it is'),
};
const LINE: Step = {
  type: 'line',
  board: { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1' },
  prompt: say('Mate in two'),
  moves: ['Kg6', 'Kg8', 'Ra8#'],
  hint: say('The king helps'),
  success: say('Done'),
};
const COLLECT: Step = {
  type: 'collect',
  board: { fen: '8/8/8/p7/4P3/8/8/R7' },
  piece: 'a1',
  targets: ['a8', 'e8'],
  maxMoves: 3,
  prompt: say('Collect'),
  success: say('All of them'),
};
const SELECT: Step = {
  type: 'select',
  board: { fen: '8/8/8/8/8/8/8/N7' },
  prompt: say('Where to?'),
  answer: ['b3', 'c2'],
  hint: say('Two and one'),
  success: say('Both'),
};
const CHOICE: Step = {
  type: 'choice',
  prompt: say('How many?'),
  options: [say('One'), say('Two'), say('Three')],
  answer: 1,
  explain: say('Two it is'),
};

const lessonOf = (...steps: Step[]): Lesson => ({
  id: 'made-up',
  title: say('Made up'),
  summary: say('For the tests'),
  steps,
});

/** The state after these actions, one after the other. */
function after(start: LessonState | Lesson, ...actions: LessonAction[]): LessonState {
  return actions.reduce(lessonReducer, 'steps' in start ? openLesson(start) : start);
}

function stepOf(state: LessonState): StepState {
  if (!state.step) throw new Error('the lesson is over');
  return state.step;
}

const move = (from: string, to: string, promotion?: 'q' | 'n'): LessonAction => ({
  type: 'move',
  move: promotion ? { from, to, promotion } : { from, to },
});
const next: LessonAction = { type: 'continue' };

describe('explain', () => {
  test('goes on at once', () => {
    const state = after(lessonOf(EXPLAIN, CHOICE));
    expect(canContinue(state)).toBe(true);

    const second = after(state, next);
    expect(second.index).toBe(1);
    expect(progressOf(second)).toEqual({ stepIndex: 1, completed: false, mistakes: 0 });
    expect(canContinue(second)).toBe(false);
  });

  test('a lesson that ends with one is complete when the learner goes on', () => {
    const state = after(lessonOf(EXPLAIN), next);
    expect(state.step).toBeNull();
    expect(progressOf(state)).toEqual({ stepIndex: 1, completed: true, mistakes: 0 });
  });
});

describe('move', () => {
  test('an accepted move is played and explained', () => {
    const state = after(lessonOf(MOVE, EXPLAIN), move('e1', 'e5'));
    const step = stepOf(state);
    expect(step.phase).toBe('solved');
    expect(step.fen).toBe('1r6/5pkp/6p1/4R3/8/7P/5PP1/6K1 b - - 0 1');
    expect(step.lastMove).toEqual({ from: 'e1', to: 'e5' });
    expect(step.mark).toEqual({ square: 'e5', tone: 'correct' });
    expect(step.feedback).toEqual({ tone: 'right', text: say('Taken') });
    expect(state.cue).toBe('capture');
    expect(state.mistakes).toBe(0);
    expect(canContinue(state)).toBe(true);
    // Solved counts at once: a reload before "Continue" must not ask for it again.
    expect(progressOf(state)).toEqual({ stepIndex: 1, completed: false, mistakes: 0 });
  });

  test('a listed wrong move gets its own text, is shown, and is taken back', () => {
    const wrong = after(lessonOf(MOVE), move('e1', 'e4'));
    expect(stepOf(wrong).phase).toBe('returning');
    expect(stepOf(wrong).fen).toContain('4R3');
    expect(stepOf(wrong).mark).toEqual({ square: 'e4', tone: 'wrong' });
    expect(stepOf(wrong).feedback).toEqual({ tone: 'wrong', text: say('One short') });
    expect(wrong.mistakes).toBe(1);
    expect(wrong.cue).toBe('illegal');
    expect(canContinue(wrong)).toBe(false);

    const back = after(wrong, { type: 'return' });
    expect(stepOf(back).phase).toBe('ready');
    expect(stepOf(back).fen).toBe(MOVE.type === 'move' ? MOVE.board.fen : '');
    expect(stepOf(back).lastMove).toBeNull();
    expect(stepOf(back).mark).toBeNull();
    // The words stay until the learner has played again.
    expect(stepOf(back).feedback).toEqual({ tone: 'wrong', text: say('One short') });
  });

  test('any other wrong move gets the general line', () => {
    const state = after(lessonOf(MOVE), move('g1', 'h1'));
    expect(stepOf(state).feedback).toEqual({ tone: 'wrong', say: 'otherMove' });
    expect(state.mistakes).toBe(1);
  });

  test('a move that is not legal, or comes at the wrong time, changes nothing', () => {
    const start = after(lessonOf(MOVE));
    expect(after(start, move('e1', 'a5'))).toBe(start);

    const wrong = after(start, move('e1', 'e4'));
    expect(after(wrong, move('e1', 'e5'))).toBe(wrong);
    const solved = after(start, move('e1', 'e5'));
    expect(after(solved, move('e5', 'e4'))).toBe(solved);
    expect(after(solved, { type: 'return' }, { type: 'reply' })).toBe(solved);
  });

  test('with anyMate every checkmate is right, and without it only the accepted one', () => {
    const other = move('b2', 'b8');
    expect(stepOf(after(lessonOf(MATE), other)).phase).toBe('solved');
    expect(after(lessonOf(MATE), other).cue).toBe('end');
    const strict = { ...MATE, anyMate: false } as Step;
    expect(stepOf(after(lessonOf(strict), other)).phase).toBe('returning');
  });

  test('where a knight is the answer, a queen is wrong', () => {
    const promote: Step = {
      type: 'move',
      board: { fen: '8/2q1P1k1/8/8/8/8/8/4K3 w - - 0 1' },
      prompt: say('Promote'),
      accept: ['e8=N+'],
      success: say('A fork'),
    };
    expect(stepOf(after(lessonOf(promote), move('e7', 'e8', 'q'))).phase).toBe('returning');
    expect(stepOf(after(lessonOf(promote), move('e7', 'e8', 'n'))).phase).toBe('solved');
  });
});

describe('line', () => {
  test('the reply is played for the learner, and the last move solves it', () => {
    const first = after(lessonOf(LINE), move('f6', 'g6'));
    expect(stepOf(first).phase).toBe('replying');
    expect(stepOf(first).feedback).toEqual({ tone: 'right', say: 'goOn' });
    expect(canContinue(first)).toBe(false);
    expect(after(first, move('a1', 'a8'))).toBe(first);

    const replied = after(first, { type: 'reply' });
    expect(stepOf(replied).phase).toBe('ready');
    expect(stepOf(replied).lastMove).toEqual({ from: 'h8', to: 'g8' });
    expect(after(replied, { type: 'reply' })).toBe(replied);

    const mate = after(replied, move('a1', 'a8'));
    expect(stepOf(mate).phase).toBe('solved');
    expect(stepOf(mate).feedback).toEqual({ tone: 'right', text: say('Done') });
    expect(mate.completed).toBe(true);
  });

  test('a wrong move later in the line goes back to where the line stood', () => {
    const replied = after(lessonOf(LINE), move('f6', 'g6'), { type: 'reply' });
    const wrong = after(replied, move('a1', 'a7'));
    expect(wrong.mistakes).toBe(1);
    expect(stepOf(wrong).feedback).toEqual({ tone: 'wrong', say: 'otherMove' });

    const back = after(wrong, { type: 'return' });
    expect(stepOf(back).fen).toBe(stepOf(replied).fen);
    expect(stepOf(back).lastMove).toEqual({ from: 'h8', to: 'g8' });
    expect(stepOf(after(back, move('a1', 'a8'))).phase).toBe('solved');
  });
});

describe('collect', () => {
  test('stars go one by one and the last one ends the step', () => {
    const start = after(lessonOf(COLLECT));
    expect(stepOf(start).stars).toEqual(['a8', 'e8']);
    expect(stepOf(start).movesLeft).toBe(3);

    const capture = after(start, move('a1', 'a5'));
    expect(capture.cue).toBe('capture');
    expect(stepOf(capture).movesLeft).toBe(2);
    expect(stepOf(capture).piece).toBe('a5');

    const one = after(capture, move('a5', 'a8'));
    expect(one.cue).toBe('promote');
    expect(stepOf(one).stars).toEqual(['e8']);

    const all = after(one, move('a8', 'e8'));
    expect(stepOf(all).phase).toBe('solved');
    expect(stepOf(all).fen).toBe('4R3/8/8/8/4P3/8/8/8');
    expect(stepOf(all).feedback).toEqual({ tone: 'right', text: say('All of them') });
  });

  test('running out of moves counts a mistake and sets the step up again', () => {
    const out = after(lessonOf(COLLECT), move('a1', 'b1'), move('b1', 'b8'), move('b8', 'a8'));
    expect(stepOf(out).phase).toBe('returning');
    expect(stepOf(out).movesLeft).toBe(0);
    expect(stepOf(out).feedback).toEqual({ tone: 'wrong', say: 'outOfMoves' });
    expect(out.mistakes).toBe(1);

    const again = after(out, { type: 'return' });
    expect(stepOf(again)).toMatchObject({
      phase: 'ready',
      fen: '8/8/8/p7/4P3/8/8/R7',
      piece: 'a1',
      stars: ['a8', 'e8'],
      movesLeft: 3,
      lastMove: null,
      feedback: { tone: 'wrong', say: 'outOfMoves' },
    });
  });

  test('the last star ends the step also with moves to spare', () => {
    const easy: Step = { ...COLLECT, targets: ['d1'], maxMoves: 3 } as Step;
    expect(stepOf(after(lessonOf(easy), move('a1', 'd1'))).phase).toBe('solved');
  });

  test('a piece with nowhere left to go is out of moves too', () => {
    const pawn: Step = {
      type: 'collect',
      board: { fen: '8/8/8/8/8/1p6/P7/8' },
      piece: 'a2',
      targets: ['c3', 'a3'],
      maxMoves: 9,
      prompt: say('Go'),
      success: say('Yes'),
    };
    // The way of the pawn that takes on b3 ends on b8, with moves left.
    let state = after(lessonOf(pawn), move('a2', 'b3'));
    for (const rank of [4, 5, 6, 7, 8]) state = after(state, move(`b${rank - 1}`, `b${rank}`));
    expect(stepOf(state).phase).toBe('returning');
    expect(stepOf(state).movesLeft).toBe(3);
    expect(stepOf(state).feedback).toEqual({ tone: 'wrong', say: 'nowhereToGo' });
    expect(state.mistakes).toBe(1);
  });

  test('only the one piece moves, and only the way it moves', () => {
    const start = after(lessonOf(COLLECT));
    expect(after(start, move('e4', 'e5'))).toBe(start);
    expect(after(start, move('a1', 'b2'))).toBe(start);
  });

  test('a board given as a full FEN works like the first field alone', () => {
    const full: Step = { ...COLLECT, board: { fen: '8/8/8/p7/4P3/8/8/R7 b - - 0 1' } } as Step;
    expect(stepOf(after(lessonOf(full), move('a1', 'a5'))).piece).toBe('a5');
  });
});

describe('select', () => {
  const toggle = (square: string): LessonAction => ({ type: 'toggle', square });
  const check: LessonAction = { type: 'check' };

  test('a click marks a square and a second click takes the mark off', () => {
    const state = after(lessonOf(SELECT), toggle('b3'), toggle('h8'));
    expect(stepOf(state).picked).toEqual(['b3', 'h8']);
    expect(stepOf(after(state, toggle('h8'))).picked).toEqual(['b3']);
  });

  test('all the right squares and no other solve it, in any order', () => {
    const state = after(lessonOf(SELECT), toggle('c2'), toggle('b3'), check);
    expect(stepOf(state).phase).toBe('solved');
    expect(stepOf(state).feedback).toEqual({ tone: 'right', text: say('Both') });
    expect(state.mistakes).toBe(0);
    expect(after(state, toggle('b3'))).toBe(state);
  });

  test('wrong squares are marked, and the learner goes on from there', () => {
    const wrong = after(lessonOf(SELECT), toggle('b3'), toggle('c2'), toggle('b2'), check);
    expect(stepOf(wrong)).toMatchObject({
      phase: 'ready',
      picked: ['b3', 'c2', 'b2'],
      wrongSquares: ['b2'],
      feedback: { tone: 'wrong', say: 'wrongSquares' },
    });
    expect(wrong.mistakes).toBe(1);

    const fixed = after(wrong, toggle('b2'));
    expect(stepOf(fixed).wrongSquares).toEqual([]);
    expect(stepOf(after(fixed, check)).phase).toBe('solved');
  });

  test('wrong squares and missing ones at once: both are said', () => {
    const state = after(lessonOf(SELECT), toggle('b3'), toggle('b2'), check);
    expect(stepOf(state)).toMatchObject({
      wrongSquares: ['b2'],
      feedback: { tone: 'wrong', say: 'wrongAndMissing' },
    });
    expect(state.mistakes).toBe(1);
  });

  test('squares that are missing are a mistake with words of its own', () => {
    const state = after(lessonOf(SELECT), toggle('b3'), check);
    expect(stepOf(state).feedback).toEqual({ tone: 'wrong', say: 'missingSquares' });
    expect(stepOf(state).wrongSquares).toEqual([]);
    expect(state.mistakes).toBe(1);
  });

  test('the same answer is not checked twice, and an empty one not at all', () => {
    const start = after(lessonOf(SELECT));
    expect(after(start, check)).toBe(start);
    const wrong = after(start, toggle('b2'), check);
    expect(after(wrong, check)).toBe(wrong);
  });
});

describe('choice', () => {
  const choose = (option: number): LessonAction => ({ type: 'choose', option });

  test('a wrong option is marked and counted once, the right one is explained', () => {
    const wrong = after(lessonOf(CHOICE), choose(0));
    expect(stepOf(wrong)).toMatchObject({
      phase: 'ready',
      wrongOptions: [0],
      feedback: { tone: 'wrong', say: 'otherAnswer' },
    });
    expect(wrong.mistakes).toBe(1);
    expect(after(wrong, choose(0))).toBe(wrong);

    const right = after(wrong, choose(1));
    expect(stepOf(right).phase).toBe('solved');
    expect(stepOf(right).feedback).toEqual({ tone: 'right', text: say('Two it is') });
    expect(right.mistakes).toBe(1);
    expect(after(right, choose(2))).toBe(right);
  });
});

describe('hint', () => {
  test('shows the hint and costs nothing', () => {
    const state = after(lessonOf(MOVE), { type: 'hint' });
    expect(stepOf(state).feedback).toEqual({ tone: 'hint', text: say('Same file') });
    expect(state.mistakes).toBe(0);
  });

  test('takes the place of the last answer, also while a wrong move is on the board', () => {
    const state = after(lessonOf(MOVE), move('e1', 'e4'), { type: 'hint' }, { type: 'return' });
    expect(stepOf(state).feedback).toEqual({ tone: 'hint', text: say('Same file') });
  });

  test('a step without a hint, and a step that is solved, have none', () => {
    const start = after(lessonOf(CHOICE));
    expect(after(start, { type: 'hint' })).toBe(start);
    const solved = after(lessonOf(MOVE), move('e1', 'e5'));
    expect(after(solved, { type: 'hint' })).toBe(solved);
  });
});

describe('going through a lesson', () => {
  const lesson = lessonOf(EXPLAIN, CHOICE, SELECT);
  const right: LessonAction = { type: 'choose', option: 1 };

  test('Continue does nothing until the step is solved', () => {
    const state = after(lesson, next);
    expect(after(state, next)).toBe(state);
    expect(after(state, right, next).index).toBe(2);
  });

  test('Back shows a step again, and it need not be solved again', () => {
    const third = after(lesson, next, right, next);
    const back = after(third, { type: 'back' });
    expect(back.index).toBe(1);
    expect(stepOf(back).phase).toBe('ready');
    expect(canContinue(back)).toBe(true);
    // The step was reached and stays reached.
    expect(progressOf(back).stepIndex).toBe(2);
    // What is tried there again is not counted again.
    expect(after(back, { type: 'choose', option: 0 }).mistakes).toBe(0);
    expect(after(back, next).index).toBe(2);
  });

  test('there is nothing before the first step', () => {
    const start = after(lesson);
    expect(after(start, { type: 'back' })).toBe(start);
  });

  test('Back in the middle of a reply leaves nothing running', () => {
    const state = after(lessonOf(EXPLAIN, LINE), next, move('f6', 'g6'), { type: 'back' });
    expect(after(state, { type: 'reply' })).toBe(state);
  });

  test('the lesson is complete with its last step, before the last Continue', () => {
    const solved = after(
      lesson,
      next,
      right,
      next,
      { type: 'toggle', square: 'b3' },
      { type: 'toggle', square: 'c2' },
      { type: 'check' },
    );
    expect(progressOf(solved)).toEqual({ stepIndex: 3, completed: true, mistakes: 0 });
    expect(solved.step).not.toBeNull();
    expect(after(solved, next).step).toBeNull();
  });

  test('a lesson that is taken again begins afresh and stays done', () => {
    const over = openLesson(lesson, { stepIndex: 3, completed: true, mistakes: 4 });
    const again = after(over, { type: 'restart' });
    expect(again.index).toBe(0);
    expect(progressOf(again)).toEqual({ stepIndex: 0, completed: true, mistakes: 0 });
  });
});

describe('skipping a step', () => {
  const lesson = lessonOf(EXPLAIN, CHOICE, SELECT);
  const next: LessonAction = { type: 'continue' };
  const skip: LessonAction = { type: 'skip' };
  const right: LessonAction = { type: 'choose', option: 1 };

  test('goes on to the next step, and the step is kept as not solved', () => {
    const state = after(lesson, next, skip);
    expect(state.index).toBe(2);
    expect(progressOf(state)).toEqual({
      stepIndex: 2,
      completed: false,
      mistakes: 0,
      skippedSteps: [1],
    });
  });

  test('only a step that asks something and is not done can be skipped', () => {
    const start = after(lesson);
    expect(canSkip(start)).toBe(false);
    expect(after(start, skip)).toBe(start);
    const asked = after(start, next);
    expect(canSkip(asked)).toBe(true);
    const solved = after(asked, right);
    expect(canSkip(solved)).toBe(false);
    expect(after(solved, skip)).toBe(solved);
    expect(canSkip(after(solved, next, { type: 'back' }))).toBe(false);
  });

  test('also while a wrong move is on the board, and nothing is left running', () => {
    const state = after(lessonOf(LINE, CHOICE), move('f6', 'f7'), skip);
    expect(state).toMatchObject({ index: 1, mistakes: 1 });
    expect(after(state, { type: 'return' })).toBe(state);
  });

  test('the last step ends the lesson', () => {
    const state = after(lesson, next, right, next, skip);
    expect(state.step).toBeNull();
    expect(progressOf(state)).toMatchObject({ completed: true, skippedSteps: [2] });
  });

  test('who goes back and solves it has not skipped it; mistakes count there', () => {
    const back = after(lesson, next, skip, { type: 'back' });
    const solved = after(back, { type: 'choose', option: 0 }, right);
    expect(progressOf(solved)).toEqual({ stepIndex: 2, completed: false, mistakes: 1 });
  });

  test('is remembered with the lesson, and forgotten when it is taken again', () => {
    const saved = { stepIndex: 3, completed: true, mistakes: 0, skippedSteps: [1, 7] };
    const over = openLesson(lesson, saved);
    expect(over.skipped).toEqual([1]);
    expect(after(over, { type: 'restart' }).skipped).toEqual([]);
  });

  test('a lesson in which nothing was solved is skipped, not done, and begins anew', () => {
    const over = after(lesson, next, skip, skip);
    expect(over.step).toBeNull();
    const saved = progressOf(over);
    expect(saved).toEqual({
      stepIndex: 3,
      completed: false,
      mistakes: 0,
      skippedSteps: [1, 2],
      skipped: true,
    });
    expect(openLesson(lesson, saved)).toMatchObject({ index: 0, reached: 0, skipped: [] });
  });

  test('costs stars: none for a lesson in which nothing was solved', () => {
    const stars = (skippedSteps: number[], mistakes = 0) =>
      starsOf(openLesson(lesson, { stepIndex: 3, completed: true, mistakes, skippedSteps }));
    expect(stars([])).toBe(3);
    expect(stars([1])).toBe(2);
    expect(stars([1], 3)).toBe(1);
    expect(stars([1, 2])).toBe(0);
  });
});

describe('opening a lesson', () => {
  const lesson = lessonOf(EXPLAIN, CHOICE, SELECT);

  test('a new one begins with the first step', () => {
    expect(openLesson(lesson)).toMatchObject({ index: 0, mistakes: 0, completed: false });
  });

  test('one that was begun goes on where the learner was, with the mistakes made', () => {
    const state = openLesson(lesson, { stepIndex: 2, completed: false, mistakes: 3 });
    expect(state).toMatchObject({ index: 2, mistakes: 3, completed: false });
    expect(progressOf(state)).toEqual({ stepIndex: 2, completed: false, mistakes: 3 });
  });

  test('one that is done opens with its result', () => {
    const state = openLesson(lesson, { stepIndex: 3, completed: true, mistakes: 3 });
    expect(state.step).toBeNull();
    expect(state.mistakes).toBe(3);
  });

  test('a lesson that has become shorter since stays within its steps', () => {
    expect(openLesson(lesson, { stepIndex: 9, completed: true, mistakes: 0 }).index).toBe(3);
    // Not done, so there is something left to do: the last step.
    expect(openLesson(lesson, { stepIndex: 9, completed: false, mistakes: 0 }).index).toBe(2);
  });
});

describe('stars', () => {
  test.each([
    [0, 3],
    [1, 3],
    [2, 2],
    [4, 2],
    [5, 1],
    [40, 1],
  ])('%i mistakes give %i', (mistakes, stars) => {
    expect(starsFor(mistakes)).toBe(stars);
  });
});
