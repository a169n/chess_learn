// What the report shows on its board, worked out from the review and from what the learner
// is doing: going through the game, watching the better line, or trying a move again. No DOM.
import { LABELS, applyMove } from '@/chess';
import type { Label, MoveResult, Square } from '@/chess';
import type { ArrowTone, SquareTone } from '@/board';
import type { Score } from '@/engine';
import { outcomeAt, scoreAt, whiteWinAt } from '@/review';
import type { GameReview, MoveReview, TryResult } from '@/review';

/**
 * What the board is used for. The better line and a try belong to the move of the game the
 * report stands on; going to another move ends them.
 */
export type Mode =
  | { kind: 'game' }
  /** `at` moves of the line have been played; it goes on by itself while `playing`. */
  | { kind: 'line'; line: MoveResult[]; at: number; playing: boolean }
  | { kind: 'try'; phase: 'waiting' }
  /** The engine is asked about the move, or could not be asked. */
  | { kind: 'try'; phase: 'checking' | 'failed'; move: MoveResult }
  | { kind: 'try'; phase: 'judged'; move: MoveResult; result: TryResult };

export interface BoardView {
  fen: string;
  lastMove: { from: Square; to: Square } | null;
  badges: Partial<Record<Square, Label>>;
  arrows: { from: Square; to: Square; tone: ArrowTone }[];
  tones: Partial<Record<Square, SquareTone>>;
  movable: 'none' | 'white' | 'black';
  score: Score | null;
  result: 'white' | 'black' | 'draw' | undefined;
}

/** The squares of a move in UCI. */
export const squares = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) });

/**
 * The move is an error with a better one to look for. Only such a move has the buttons that
 * give the answer, so only of such a move may the better one be kept back.
 */
export const hasAnswer = (move: MoveReview): boolean =>
  LABELS[move.label].isError && move.best !== null;

/** The moves of the engine's line that begins with the better move. */
export function betterLine(move: MoveReview): MoveResult[] {
  const line: MoveResult[] = [];
  for (const san of move.best?.line ?? []) {
    const played = applyMove(line.at(-1)?.fen ?? move.fenBefore, san);
    if (!played) break;
    line.push(played);
  }
  return line;
}

/**
 * `index` is that of the move in `review.moves`; -1 is the position before the first one.
 * `hidesBetter`: no arrow gives the better move away.
 */
export function boardView(
  review: GameReview,
  index: number,
  mode: Mode,
  hidesBetter = false,
): BoardView {
  const move = review.moves[index];
  const still: Pick<BoardView, 'badges' | 'arrows' | 'tones' | 'movable'> = {
    badges: {},
    arrows: [],
    tones: {},
    movable: 'none',
  };
  if (!move || mode.kind === 'game') {
    const evaluation = review.evals[index + 1];
    const { best } = move ?? {};
    return {
      ...still,
      fen: evaluation.fen,
      lastMove: move ? squares(move.uci) : null,
      badges: move ? { [squares(move.uci).to]: move.label } : {},
      arrows:
        best && hasAnswer(move) && !hidesBetter ? [{ ...squares(best.uci), tone: 'best' }] : [],
      score: scoreAt(evaluation),
      result: outcomeAt(evaluation.fen) ?? undefined,
    };
  }

  // Before the move: the evaluation there is also that of the better line.
  const previous = review.moves[index - 1];
  const before = {
    ...still,
    fen: move.fenBefore,
    lastMove: previous ? squares(previous.uci) : null,
    score: scoreAt(review.evals[index]),
    result: undefined,
  };
  const after = ({ fen, from, to }: MoveResult) => ({
    ...before,
    fen,
    lastMove: { from, to },
    result: outcomeAt(fen) ?? undefined,
  });

  if (mode.kind === 'line') return mode.at === 0 ? before : after(mode.line[mode.at - 1]);
  if (mode.phase === 'waiting') {
    return { ...before, movable: move.color === 'w' ? 'white' : 'black' };
  }
  if (mode.phase !== 'judged') return after(mode.move);
  const { accepted, score } = mode.result;
  // Without a score of its own it is the best move, or the one from the game once more.
  const known = mode.move.uci === move.uci ? scoreAt(review.evals[index + 1]) : before.score;
  return {
    ...after(mode.move),
    score: score ?? known,
    tones: { [mode.move.to]: accepted ? 'correct' : 'wrong' },
  };
}

export interface GraphPoint {
  /** 0 to 100, from the first position to the last. */
  x: number;
  /** White's chance of winning, 0 to 100. */
  white: number;
  /** The label of the move that led here, when it was an error. */
  error: Label | null;
  /** It was a brilliant move. */
  isBrilliant: boolean;
}

/** One point for each position of the game. */
export function graphPoints(review: GameReview): GraphPoint[] {
  return review.evals.map((evaluation, i) => {
    const label = review.moves[i - 1]?.label;
    return {
      x: (100 * i) / Math.max(1, review.evals.length - 1),
      white: whiteWinAt(evaluation),
      error: label && LABELS[label].isError ? label : null,
      isBrilliant: label === 'superb',
    };
  });
}

/** The position nearest to a place on the graph: 0 is its left edge, 1 its right one. */
export function plyAt(place: number, moves: number): number {
  return Math.round(Math.min(1, Math.max(0, place)) * moves);
}
