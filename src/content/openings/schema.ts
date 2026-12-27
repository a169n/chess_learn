// The format of an opening.
//
// An opening is one file, src/content/openings/data/<id>.ts, that exports `opening`. Its id, its
// name and where it stands in the list are in catalogue.ts already: nothing else is edited to add
// one. docs/openings/writing-guide.md says how it is written, data/italian-game.ts is the model to
// copy, and `OPENINGS=<id> npm run openings:check` checks it.
//
// This file holds types only.
import type { Square } from '@/chess';

/**
 * A text in the three languages, each written and none left out. Plain words; `**bold**` marks a
 * term; moves in the letters of the language ("Nf3", «Кf3»), as in the lessons.
 */
export interface OpeningText {
  en: string;
  ru: string;
  kk: string;
}

/** From one square to another. Its colour is that of the piece it begins at: the learner's or the opponent's. */
export type Arrow = [from: Square, to: Square];

/** A text with what it speaks of drawn on the board. */
export interface Drawn {
  text: OpeningText;
  arrows?: Arrow[];
  squares?: Square[];
}

/**
 * A place in a line: `move` is a move of it with its number, `'3. Bc4'` for White and
 * `'3... Bc5'` for Black. (The number is there so that a slip is found.)
 */
export interface Place {
  line: string;
  move: string;
}

/** A thought of the overview: it is drawn on the position of the catalogue, or on another one. */
export interface Thought extends Drawn {
  at?: Place;
}

/** What is said to a move the learner tries that is not the move of the line. */
export interface Remark {
  san: string;
  text: OpeningText;
  /**
   * Under `wrong` only: a known trap that the engine can hold, with moves nobody finds at the
   * board. The text says what goes wrong, and the engine is not believed.
   */
  risky?: true;
}

/** One move of a line, of either side. */
export interface OpeningMove {
  /** In SAN exactly as chess.js writes it: 'Bc4', 'exd5', 'O-O', 'Bb5+'. */
  san: string;
  /**
   * What the move does here and, for the learner's, what happens without it. It is read with the
   * position after the move on the board, and the arrows and squares belong to that position.
   */
  text: OpeningText;
  arrows?: Arrow[];
  squares?: Square[];
  /**
   * The learner's moves only, and every one of them: what the position asks for, without naming
   * the move. It is read before the move is made: over the arrow when the line is learnt, as the
   * hint when it is played from memory.
   */
  lead?: OpeningText;
  /** Other good moves of the learner. They are taken back, and they are no mistake. */
  also?: Remark[];
  /** Tempting moves of the learner that are worse, and why. */
  wrong?: Remark[];
  /** The learner gives something up on purpose: the text says so, and the engine is not believed. */
  offer?: true;
  /** The opponent's move is a mistake, as the text says. It gets that sign on the board. */
  mistake?: true;
}

export interface OpeningLine {
  /** Lowercase words with hyphens. Progress is saved under it: it does not change once it is out. */
  id: string;
  /** The first line is `main` and no other. `trap`: somebody is to be caught, or not to be. */
  kind: 'main' | 'line' | 'trap';
  title: OpeningText;
  /** What the line is about and when it comes up, before its first move. */
  about: OpeningText;
  /**
   * The move of an earlier line after which this one goes its own way. Its own first move is the
   * opponent's: the learner has one move in every position, whatever the line.
   */
  from?: Place;
  /** The moves of its own, or all of them where there is no `from`. The last one is the learner's. */
  moves: OpeningMove[];
  /** What to aim for once the line is over. */
  end: Drawn;
}

export interface Opening {
  id: string;
  /** One line for the card: what kind of game it gives. */
  summary: OpeningText;
  /** Why a beginner should start with it: for the openings the catalogue recommends. */
  recommended?: OpeningText;
  /** The idea in three or four thoughts, one or two sentences each. */
  idea: Thought[];
  /** What each side wants. */
  plans: { white: Thought; black: Thought };
  lines: OpeningLine[];
}
