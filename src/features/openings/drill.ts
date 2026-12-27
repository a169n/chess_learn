// A line of an opening while it is worked on: what stands on the board, what was last said, and
// what a move, a hint or "Next" makes of it. No DOM, no clock: useDrill.ts has those.
//
// Two ways to work. `learn`: every move has its card, the opponent's too, and the learner makes
// the moves that the card names. `practise`: the learner makes them from memory and the opponent
// answers by itself. In both a move that is not the one of the line stands on the board for a
// moment, is explained, and goes back.
import { applyMove, epdOf, type MoveInput, type MoveResult } from '@/chess';
import { readAnswer, type Answer, type AnswerFile } from '@/content/openings/answers';
import { openingBegunBy } from '@/content/openings/catalogue';
import type { PlayedLine, Ply } from '@/content/openings/lines';
import type { OpeningText } from '@/content/openings/schema';

export type Way = 'learn' | 'practise';

/** What was said last. */
export type Said =
  /** The move is that of the line. `isLate`: found after a mistake, or with a hint. */
  | { kind: 'right'; isLate: boolean }
  /** Another move, about which the author has written. */
  | { kind: 'remark'; isGood: boolean; san: string; text: OpeningText; opens: string | null }
  /** Another move, about which only the engine knows; null: not even that. */
  | {
      kind: 'answer';
      isGood: boolean;
      san: string;
      answer: Answer | null;
      /** The id of another opening of the site, where the move begins one. */
      opens: string | null;
    }
  | { kind: 'hint' };

/** A move that is not of the line, while it stands on the board. */
export interface Astray {
  move: MoveResult;
  /** What the opponent would answer to it, where that is said. */
  reply: MoveResult | null;
}

export interface Drill {
  way: Way;
  line: PlayedLine;
  answers: AnswerFile;
  /** How many moves of the line are on the board. */
  at: number;
  astray: Astray | null;
  said: Said | null;
  /** Counts what was said, so that the same words twice are news twice. */
  news: number;
  /** 0 none, 1 the piece is marked, 2 the move is drawn. */
  hint: 0 | 1 | 2;
  /** How many moves were tried in this position that count as mistakes. */
  misses: number;
  /** Mistakes and positions with a hint, over the whole line. */
  slips: number;
  /** The line has been gone through to its end. */
  isOver: boolean;
}

export type DrillAction =
  | { type: 'move'; move: MoveInput }
  /** The move that went astray goes back. */
  | { type: 'return' }
  /** The next move of the line is made, whoever's it is. */
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'goto'; at: number }
  | { type: 'hint' }
  | { type: 'restart' };

/** Where a line was left, for a page that is loaded again in the middle of it. */
export interface Place {
  at: number;
  slips: number;
  misses: number;
  hint: 0 | 1 | 2;
}

export const placeIn = ({ at, slips, misses, hint }: Drill): Place => ({ at, slips, misses, hint });

/** A drill that goes on from there; as it was given where that cannot be. */
export function resumeDrill(drill: Drill, place: Place | null): Drill {
  if (!place || place.at > drill.line.plies.length) return drill;
  return { ...drill, ...place };
}

export function startDrill(line: PlayedLine, way: Way, answers: AnswerFile = {}): Drill {
  return {
    way,
    line,
    answers,
    // What another line has taught need not be read again: it can be looked at with Back.
    at: way === 'learn' ? line.start : 0,
    astray: null,
    said: null,
    news: 0,
    hint: 0,
    misses: 0,
    slips: 0,
    isOver: false,
  };
}

/** The move that is to be made now; undefined when all of them are on the board. */
export const nextPly = ({ line, at }: Drill): Ply | undefined => line.plies[at];

/** The move that led to the position; undefined before the first one. */
export const lastPly = ({ line, at }: Drill): Ply | undefined => line.plies[at - 1];

/** The position on the board. */
export function fenOf(drill: Drill): string {
  if (drill.astray) return drill.astray.move.fen;
  return lastPly(drill)?.played.fen ?? drill.line.plies[0].before;
}

/** Whether the board waits for a move of the learner's. */
export const isLearnersTurn = (drill: Drill): boolean =>
  !drill.isOver && !drill.astray && nextPly(drill)?.byLearner === true;

const moved = (drill: Drill, at: number, said: Said | null): Drill => ({
  ...drill,
  at,
  astray: null,
  said,
  news: drill.news + (said ? 1 : 0),
  hint: 0,
  misses: 0,
});

function tryMove(drill: Drill, input: MoveInput): Drill {
  const next = nextPly(drill);
  if (!isLearnersTurn(drill) || !next) return drill;
  const move = applyMove(next.before, input);
  if (!move) return drill;
  if (move.san === next.played.san) {
    const isLate = drill.misses > 0 || drill.hint > 0;
    return moved(drill, drill.at + 1, { kind: 'right', isLate });
  }

  const { also = [], wrong = [] } = next.move;
  const good = also.find(({ san }) => san === move.san);
  const bad = wrong.find(({ san }) => san === move.san);
  const opens = openingBegunBy(move.fen, move.color === 'w' ? 'white' : 'black')?.id ?? null;
  let said: Said;
  let reply: MoveResult | null = null;
  if (good ?? bad) {
    said = { kind: 'remark', isGood: !!good, san: move.san, text: (good ?? bad)!.text, opens };
  } else {
    const answer = readAnswer(drill.answers[epdOf(next.before)]?.[move.san]);
    said = { kind: 'answer', isGood: answer?.verdict === 'good', san: move.san, answer, opens };
    if (answer?.reply) reply = applyMove(move.fen, answer.reply);
  }
  const missed = said.isGood ? 0 : 1;
  return {
    ...drill,
    astray: { move, reply },
    said,
    news: drill.news + 1,
    misses: drill.misses + missed,
    slips: drill.slips + missed,
  };
}

/** The drill after an action; the same object when the action has no place now. */
export function drillAfter(drill: Drill, action: DrillAction): Drill {
  const { at, line, hint } = drill;
  switch (action.type) {
    case 'move':
      return tryMove(drill, action.move);
    case 'return':
      return drill.astray ? { ...drill, astray: null } : drill;
    case 'next':
      if (at < line.plies.length) return moved(drill, at + 1, null);
      return drill.isOver ? drill : { ...drill, isOver: true, said: null };
    case 'back':
      return at > 0 ? { ...moved(drill, at - 1, null), isOver: false } : drill;
    case 'goto':
      if (action.at < 0 || action.at > line.plies.length || action.at === at) return drill;
      return { ...moved(drill, action.at, null), isOver: false };
    case 'hint': {
      if (!nextPly(drill)?.byLearner || drill.isOver || hint === 2) return drill;
      return {
        ...drill,
        astray: null,
        hint: hint === 0 ? 1 : 2,
        said: { kind: 'hint' },
        news: drill.news + 1,
        // One position counts once, however much help it took.
        slips: drill.slips + (hint === 0 && drill.misses === 0 ? 1 : 0),
      };
    }
    case 'restart':
      return startDrill(line, drill.way, drill.answers);
  }
}
