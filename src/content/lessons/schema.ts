// The lesson format.
//
// A lesson is one file, src/content/lessons/data/<id>.ts, that exports `lesson`. Nothing
// else is edited to add one. docs/lessons/writing-guide.md says how lessons are written
// and what each of them teaches, data/the-rook.ts is the model to copy, and
// `LESSONS=<id> npm run lessons:check` checks a lesson (validate.ts has the rules).
//
// This file holds types only. Every module takes the types of a lesson from here, the
// lesson player too: './index' loads every lesson and is not for the browser.
import type { Square } from '@/chess';

/**
 * A text in every language of the site.
 *
 * A text is plain words. `**bold**` marks a term and a blank line starts a new
 * paragraph; no other formatting exists. Type ordinary spaces: the site ties short
 * Russian words and dashes to their neighbours itself. A text is shown through
 * `parseText` (text.ts), never as HTML.
 *
 * A title, a summary and a choice option are one line without bold, so that they can
 * also be used where only plain text goes, such as the title of a page.
 */
export interface Text {
  en: string;
  ru: string;
  /**
   * Kazakh. It may be left out while the course is being translated: the site then shows the
   * Russian text (`textIn` in text.ts), and `npm run lessons:check` counts what is missing.
   */
  kk?: string;
}

/** The board a step shows. */
export interface LessonBoard {
  /**
   * A FEN, or its first field alone.
   *
   * For a `move` and a `line` step this is a legal position with both kings, all six
   * fields, written as the chess core writes it (`normalizeFen`). Every other step may
   * show any board, also a drill that is not a legal position: a lone rook, no kings.
   */
  fen: string;
  /** The side at the bottom. White unless the learner plays Black. */
  orientation?: 'white' | 'black';
  /** Arrows drawn on the board, each from one square to another. */
  arrows?: [from: Square, to: Square][];
  /** Squares that are highlighted. */
  squares?: Square[];
}

interface StepBase {
  /** A short heading for the step. */
  title?: Text;
}

/** Text to read, with a board when a picture helps. Nothing on the board can be moved. */
export interface ExplainStep extends StepBase {
  type: 'explain';
  text: Text;
  board?: LessonBoard;
}

/** Find one move. The learner plays the side to move. */
export interface MoveStep extends StepBase {
  type: 'move';
  board: LessonBoard;
  prompt: Text;
  /**
   * Every move that answers the prompt, in SAN exactly as chess.js writes it from this
   * position, with `+` and `#`: 'Rxd5', 'Qxf7#', 'e8=Q+', 'O-O'. At least one.
   *
   * A promotion is the move to one piece: where 'e8=N+' is the answer, 'e8=Q' is a wrong
   * move. So wherever a pawn of the learner's can promote in a step, the lesson player
   * has to let the learner choose the piece, whatever the auto-queen setting says: with
   * that setting on, a board promotes to a queen without asking, and a step that wants
   * another piece could not be solved.
   */
  accept: string[];
  /** Also accept any other move that gives checkmate. Set it wherever the learner can mate. */
  anyMate?: boolean;
  /** What to say after particular wrong moves (SAN, written as in `accept`). */
  wrong?: { move: string; text: Text }[];
  /** Points at the idea, not at the move. */
  hint?: Text;
  /** Shown after the right move: why it worked. */
  success: Text;
}

/** Several moves in a row. The opponent's replies are played for the learner. */
export interface LineStep extends StepBase {
  type: 'line';
  board: LessonBoard;
  prompt: Text;
  /**
   * The moves in SAN, written as in `MoveStep.accept`: the learner's move, the reply,
   * the learner's move, and so on. The learner makes the first and the last move, so
   * the number of moves is odd: `['Kg6', 'Kg8', 'Ra8#']` is a mate in two, in which
   * Black's Kg8 is played for the learner. Where the learner promotes a pawn, the piece
   * is chosen as in a move step.
   */
  moves: string[];
  hint?: Text;
  success: Text;
}

/**
 * Move one piece to collect every star. Only that piece moves, by the way its kind
 * moves (`freeDests` of the chess core): it may capture enemy pieces, and there is no
 * check, no castling and no promotion. A star is collected when the piece lands on it,
 * and the step is over with the last star. (So a pawn may walk up to its last rank as
 * long as it cannot get there before it has every star: the check sees to that.)
 */
export interface CollectStep extends StepBase {
  type: 'collect';
  /** Need not be a legal position. */
  board: LessonBoard;
  /** The square of the piece that moves. */
  piece: Square;
  /** The squares of the stars. All of them are empty at the start. */
  targets: Square[];
  /** The number of moves the learner has: the fewest possible, or one more. */
  maxMoves: number;
  prompt: Text;
  success: Text;
}

/** Mark squares on the board: every square a piece can go to, the piece that is not defended. */
export interface SelectStep extends StepBase {
  type: 'select';
  board: LessonBoard;
  prompt: Text;
  /** The squares to mark, one to eight of them. */
  answer: Square[];
  hint?: Text;
  success: Text;
}

/** A question with two to four answers, with or without a board. */
export interface ChoiceStep extends StepBase {
  type: 'choice';
  board?: LessonBoard;
  prompt: Text;
  options: Text[];
  /** The place of the right option in `options`, counted from 0. */
  answer: number;
  /** Shown after the right choice: why it is right. */
  explain: Text;
}

export type Step = ExplainStep | MoveStep | LineStep | CollectStep | SelectStep | ChoiceStep;

export interface Lesson {
  /** The name of the lesson's file and of its page: 'the-rook'. One of the ids in curriculum.ts. */
  id: string;
  /** As the writing guide gives it; curriculum.ts has the same title. */
  title: Text;
  /** One or two sentences for the course map. */
  summary: Text;
  steps: Step[];
  /** The puzzle theme that goes with the lesson, where the writing guide gives one. */
  puzzleTheme?: string;
}

/** A group of lessons on the course map. Level 0 is the rules, Level 1 first tactics and checkmates. */
export interface Unit {
  id: string;
  level: 0 | 1;
  title: Text;
}
