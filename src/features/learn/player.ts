// The course of a lesson, without the screen: which step the learner is on, what stands on
// its board, what was answered and what is said about it. The lesson player shows a
// `LessonState` and turns everything the learner does into a `LessonAction`.
//
// Nothing here waits. Where something is shown for a moment (a wrong move, the reply of the
// opponent) the state says so in `phase`, and the player sends `return` or `reply` when the
// moment is over. An action that does not fit the state gives back the very same state, so
// a late timer, a second click or a move made too early has no effect.
//
// Three rules that are not obvious:
// - A step counts as done when it is solved, not when the learner goes on: who closes the
//   page in between is not asked again.
// - A step that was done before may be tried again (`back`), and nothing is counted then.
// - A step that was skipped is behind the learner but not solved. It counts as solved once the
//   learner has gone back and solved it.
import { soundFor, type BoardMove, type SoundKind } from '@/board';
import { applyMove, freeDests, movePiece, pieceAt, type Square } from '@/chess';
import type { CollectStep, Lesson, Step, Text } from '@/content/lessons/schema';

/**
 * What the step is doing: `ready` waits for the learner, `replying` for the reply that is
 * played for the opponent, `returning` for a wrong move to be taken back.
 */
export type Phase = 'ready' | 'replying' | 'returning' | 'solved';

/** The answers that are the same in every lesson. Their words are in the dictionary. */
export type Remark =
  | 'otherMove'
  | 'goOn'
  | 'outOfMoves'
  | 'nowhereToGo'
  | 'wrongSquares'
  | 'wrongAndMissing'
  | 'missingSquares'
  | 'otherAnswer';

/** What is said to the learner: a text of the lesson, or a remark. */
export interface Feedback {
  tone: 'right' | 'wrong' | 'hint';
  text?: Text;
  say?: Remark;
}

/** The parts of a step's board that moves change. */
interface Standing {
  fen: string;
  lastMove: { from: Square; to: Square } | null;
  /** `collect`: where the piece that moves is, the stars that are left, the moves that are left. */
  piece: Square | null;
  stars: Square[];
  movesLeft: number;
}

export interface StepState extends Standing {
  phase: Phase;
  /** The square of the learner's last move, and whether the move was right. */
  mark: { square: Square; tone: 'correct' | 'wrong' } | null;
  feedback: Feedback | null;
  /** How often something was said in this step: the same words twice are news both times. */
  said: number;
  /** `line`: how many of its moves are on the board, replies included. */
  played: number;
  /** What `return` goes back to. */
  before: Standing | null;
  /** `select`: the marked squares, and those of them that the last check found wrong. */
  picked: Square[];
  wrongSquares: Square[];
  /** `select`: true when these very squares have been checked. */
  checked: boolean;
  /** `choice`: the wrong options that were chosen. */
  wrongOptions: number[];
}

export interface LessonState {
  lesson: Lesson;
  /** The step that is shown, or the number of steps when the lesson is over. */
  index: number;
  /** How many steps are done, from the first one on. */
  reached: number;
  /** The mistakes made on this way through the lesson. */
  mistakes: number;
  /** How often something was answered right and wrong since the lesson was opened. */
  answers: { right: number; wrong: number };
  /** The places of the steps that were skipped and not solved since. */
  skipped: number[];
  /** Whether the lesson was ever finished. */
  completed: boolean;
  /** The step that is shown; null when the lesson is over. */
  step: StepState | null;
  /** The sound that goes with the last action. */
  cue: SoundKind | null;
}

export type LessonAction =
  | { type: 'move'; move: BoardMove }
  /** The opponent's reply is due. */
  | { type: 'reply' }
  /** The wrong move has been seen: take it back. */
  | { type: 'return' }
  | { type: 'toggle'; square: Square }
  | { type: 'check' }
  | { type: 'choose'; option: number }
  | { type: 'hint' }
  | { type: 'continue' }
  /** Goes on without an answer. */
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'restart' };

/** What is kept of a lesson between visits: the part of `LessonProgress` that is the player's. */
export interface SavedLesson {
  stepIndex: number;
  completed: boolean;
  mistakes: number;
  /** Not there when no step was skipped. */
  skippedSteps?: number[];
  /** The lesson was skipped: by its link, or step by step. Not there otherwise. */
  skipped?: true;
}

/** One to three stars for a finished lesson. */
export function starsFor(mistakes: number): 1 | 2 | 3 {
  if (mistakes <= 1) return 3;
  return mistakes <= 4 ? 2 : 1;
}

/**
 * The stars of a lesson that is over. A step that was skipped weighs as much as two mistakes,
 * so one of them is enough to miss the third star; who has solved nothing gets no star.
 */
export function starsOf({ lesson, mistakes, skipped }: LessonState): 0 | 1 | 2 | 3 {
  return hasSolvedNothing({ lesson, skipped }) ? 0 : starsFor(mistakes + 2 * skipped.length);
}

/** Whether every question of the lesson was skipped. */
export function hasSolvedNothing({ lesson, skipped }: Pick<LessonState, 'lesson' | 'skipped'>) {
  const questions = lesson.steps.filter(({ type }) => type !== 'explain');
  return skipped.length > 0 && skipped.length >= questions.length;
}

function standingAtStart(step: Step): Standing {
  const collect = step.type === 'collect' ? step : null;
  return {
    // A question without a board has an empty one: nothing on it is ever moved.
    fen: step.board?.fen ?? '8/8/8/8/8/8/8/8',
    lastMove: null,
    piece: collect?.piece ?? null,
    stars: collect?.targets ?? [],
    movesLeft: collect?.maxMoves ?? 0,
  };
}

function freshStep(step: Step | undefined): StepState | null {
  if (!step) return null;
  return {
    ...standingAtStart(step),
    phase: 'ready',
    mark: null,
    feedback: null,
    said: 0,
    played: 0,
    before: null,
    picked: [],
    wrongSquares: [],
    checked: false,
    wrongOptions: [],
  };
}

/** Opens a lesson, where the learner left it. A lesson that is done opens with its result. */
export function openLesson(lesson: Lesson, found?: SavedLesson): LessonState {
  // Who has skipped it step by step to its end begins anew.
  const isLeft = found?.skipped && found.stepIndex >= lesson.steps.length;
  const saved = isLeft ? undefined : found;
  const completed = saved?.completed ?? false;
  // A lesson can have fewer steps than on the last visit. One that is not done has at
  // least one step left.
  const last = completed ? lesson.steps.length : lesson.steps.length - 1;
  const index = Math.min(saved?.stepIndex ?? 0, last);
  return {
    lesson,
    index,
    reached: index,
    mistakes: saved?.mistakes ?? 0,
    answers: { right: 0, wrong: 0 },
    skipped: (saved?.skippedSteps ?? []).filter((place) => place < lesson.steps.length),
    completed,
    step: freshStep(lesson.steps[index]),
    cue: null,
  };
}

export function progressOf(state: LessonState): SavedLesson {
  const { reached: stepIndex, completed, mistakes, skipped } = state;
  const saved: SavedLesson = { stepIndex, completed, mistakes };
  if (skipped.length > 0) saved.skippedSteps = skipped;
  if (!completed && stepIndex >= state.lesson.steps.length) saved.skipped = true;
  return saved;
}

/** Whether the learner may go on: the step is there to be read, is solved, or was solved before. */
export function canContinue(state: LessonState): boolean {
  if (!state.step) return false;
  return (
    state.lesson.steps[state.index].type === 'explain' ||
    state.step.phase === 'solved' ||
    state.index < state.reached
  );
}

/** Whether the step may be skipped: it asks something and has not been done. */
export function canSkip(state: LessonState): boolean {
  return state.step !== null && !canContinue(state);
}

function goTo(state: LessonState, index: number): LessonState {
  return { ...state, index, step: freshStep(state.lesson.steps[index]), cue: null };
}

/** The step that is shown is done. */
function withStepDone(state: LessonState): LessonState {
  const reached = Math.max(state.reached, state.index + 1);
  const isOver = reached >= state.lesson.steps.length;
  const completed = state.completed || (isOver && !hasSolvedNothing(state));
  return { ...state, reached, completed };
}

function solve(
  state: LessonState,
  step: StepState,
  change: Partial<StepState>,
  text: Text,
  cue: SoundKind,
): LessonState {
  return withStepDone({
    ...state,
    skipped: state.skipped.filter((place) => place !== state.index),
    step: {
      ...step,
      ...change,
      phase: 'solved',
      feedback: { tone: 'right', text },
      said: step.said + 1,
    },
    cue,
  });
}

function fail(
  state: LessonState,
  step: StepState,
  change: Partial<StepState>,
  feedback: Omit<Feedback, 'tone'>,
): LessonState {
  // A step that was solved before is only tried again.
  const counts = state.index >= state.reached || state.skipped.includes(state.index);
  return {
    ...state,
    step: { ...step, ...change, feedback: { tone: 'wrong', ...feedback }, said: step.said + 1 },
    mistakes: counts ? state.mistakes + 1 : state.mistakes,
    cue: 'illegal',
  };
}

const standingOf = ({ fen, lastMove, piece, stars, movesLeft }: StepState): Standing => ({
  fen,
  lastMove,
  piece,
  stars,
  movesLeft,
});

function play(state: LessonState, step: StepState, move: BoardMove): LessonState {
  const task = state.lesson.steps[state.index];
  if (step.phase !== 'ready') return state;
  if (task.type === 'collect') return collect(state, step, task, move);
  if (task.type !== 'move' && task.type !== 'line') return state;

  const made = applyMove(step.fen, move);
  if (!made) return state;
  const shown = { fen: made.fen, lastMove: { from: made.from, to: made.to } };
  const mark = { square: made.to, tone: 'correct' } as const;

  const isRight =
    task.type === 'line'
      ? made.san === task.moves[step.played]
      : task.accept.includes(made.san) || (task.anyMate === true && made.isCheckmate);
  if (!isRight) {
    const text =
      task.type === 'move' ? task.wrong?.find(({ move: san }) => san === made.san)?.text : null;
    return fail(
      state,
      step,
      {
        ...shown,
        phase: 'returning',
        mark: { square: made.to, tone: 'wrong' },
        before: standingOf(step),
      },
      text ? { text } : { say: 'otherMove' },
    );
  }

  const played = step.played + 1;
  if (task.type === 'move' || played >= task.moves.length) {
    return solve(state, step, { ...shown, mark, played }, task.success, soundFor(made));
  }
  return {
    ...state,
    step: {
      ...step,
      ...shown,
      mark,
      played,
      phase: 'replying',
      feedback: { tone: 'right', say: 'goOn' },
      said: step.said + 1,
    },
    cue: soundFor(made),
  };
}

function collect(
  state: LessonState,
  step: StepState,
  task: CollectStep,
  { from, to }: BoardMove,
): LessonState {
  if (from !== step.piece || !freeDests(step.fen, from).includes(to)) return state;
  const isStar = step.stars.includes(to);
  const isCapture = pieceAt(step.fen, to) !== null;
  const shown = {
    fen: movePiece(step.fen, from, to),
    lastMove: { from, to },
    piece: to,
    stars: step.stars.filter((star) => star !== to),
    movesLeft: step.movesLeft - 1,
  };
  if (shown.stars.length === 0) return solve(state, step, shown, task.success, 'promote');

  const isStuck = freeDests(shown.fen, to).length === 0;
  if (shown.movesLeft <= 0 || isStuck) {
    return fail(
      state,
      step,
      { ...shown, phase: 'returning', before: standingAtStart(task) },
      { say: shown.movesLeft <= 0 ? 'outOfMoves' : 'nowhereToGo' },
    );
  }
  return {
    ...state,
    step: { ...step, ...shown, feedback: null },
    cue: isStar ? 'promote' : isCapture ? 'capture' : 'move',
  };
}

function reply(state: LessonState, step: StepState): LessonState {
  const task = state.lesson.steps[state.index];
  if (step.phase !== 'replying' || task.type !== 'line') return state;
  // The check of the lessons sees to it that the reply is legal.
  const made = applyMove(step.fen, task.moves[step.played]);
  if (!made) return state;
  return {
    ...state,
    step: {
      ...step,
      phase: 'ready',
      fen: made.fen,
      lastMove: { from: made.from, to: made.to },
      mark: null,
      played: step.played + 1,
    },
    cue: soundFor(made),
  };
}

function toggle(state: LessonState, step: StepState, square: Square): LessonState {
  const isSelect = state.lesson.steps[state.index].type === 'select';
  if (!isSelect || step.phase !== 'ready') return state;
  const without = (squares: Square[]) => squares.filter((other) => other !== square);
  return {
    ...state,
    step: {
      ...step,
      picked: step.picked.includes(square) ? without(step.picked) : [...step.picked, square],
      wrongSquares: without(step.wrongSquares),
      checked: false,
    },
    cue: null,
  };
}

function check(state: LessonState, step: StepState): LessonState {
  const task = state.lesson.steps[state.index];
  if (task.type !== 'select' || !canCheck(step)) return state;
  const wrongSquares = step.picked.filter((square) => !task.answer.includes(square));
  const isMissing = task.answer.some((square) => !step.picked.includes(square));
  if (wrongSquares.length === 0 && !isMissing) {
    return solve(state, step, { wrongSquares, checked: true }, task.success, 'promote');
  }
  // Who is told only of the wrong squares takes them off, checks again and has made a
  // second mistake: what is missing is said at once.
  const say =
    wrongSquares.length === 0 ? 'missingSquares' : isMissing ? 'wrongAndMissing' : 'wrongSquares';
  return fail(state, step, { wrongSquares, checked: true }, { say });
}

/** Whether there is a selection to check that has not been checked yet. */
export function canCheck(step: StepState): boolean {
  return step.phase === 'ready' && step.picked.length > 0 && !step.checked;
}

function choose(state: LessonState, step: StepState, option: number): LessonState {
  const task = state.lesson.steps[state.index];
  if (task.type !== 'choice' || step.phase !== 'ready') return state;
  if (option === task.answer) return solve(state, step, {}, task.explain, 'promote');
  if (step.wrongOptions.includes(option)) return state;
  return fail(
    state,
    step,
    { wrongOptions: [...step.wrongOptions, option] },
    { say: 'otherAnswer' },
  );
}

/** The hint of a step, where it has one. */
export function hintOf(step: Step): Text | undefined {
  return 'hint' in step ? step.hint : undefined;
}

export function lessonReducer(state: LessonState, action: LessonAction): LessonState {
  const after = afterAction(state, action);
  const { step, index, answers } = after;
  const tone = step?.feedback?.tone;
  const isAnswer = index === state.index && step?.said !== state.step?.said;
  if (!isAnswer || !tone || tone === 'hint') return after;
  return { ...after, answers: { ...answers, [tone]: answers[tone] + 1 } };
}

function afterAction(state: LessonState, action: LessonAction): LessonState {
  if (action.type === 'restart') return goTo({ ...state, reached: 0, mistakes: 0, skipped: [] }, 0);

  const { step } = state;
  if (!step) return state;
  switch (action.type) {
    case 'move':
      return play(state, step, action.move);
    case 'reply':
      return reply(state, step);
    case 'return':
      if (step.phase !== 'returning' || !step.before) return state;
      return {
        ...state,
        step: { ...step, ...step.before, phase: 'ready', mark: null, before: null },
        cue: null,
      };
    case 'toggle':
      return toggle(state, step, action.square);
    case 'check':
      return check(state, step);
    case 'choose':
      return choose(state, step, action.option);
    case 'hint': {
      const text = hintOf(state.lesson.steps[state.index]);
      if (!text || step.phase === 'solved') return state;
      return {
        ...state,
        step: { ...step, feedback: { tone: 'hint', text }, said: step.said + 1 },
        cue: null,
      };
    }
    case 'continue':
      return canContinue(state) ? goTo(withStepDone(state), state.index + 1) : state;
    case 'skip': {
      if (!canSkip(state)) return state;
      const skipped = [...state.skipped, state.index];
      return goTo(withStepDone({ ...state, skipped }), state.index + 1);
    }
    case 'back':
      return state.index > 0 ? goTo(state, state.index - 1) : state;
  }
}
