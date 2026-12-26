// What the chess engine thinks of the exercises of a lesson: for `npm run lessons:check`.
// It is not part of the site.
//
// An exercise is sound when its accepted moves are the best ones and no move that is as
// good is left out. `validateLesson` cannot know that; the engine can say a good deal
// about it. For every position in which the learner moves by the rules (a move step, each
// of the learner's moves in a line) it gives the engine's best move, what each accepted
// move loses against it, and the moves that are not accepted and lose next to nothing:
// the answers that may be missing. For a line it also says what the engine would have
// played in place of each reply. All of this informs the author and the reviewers; they
// decide.
//
// "Loses" is counted in chances of winning, 0 to 100, as the game review counts it. That
// measure is flat where a side is winning anyway: with a queen up, most moves lose
// nothing. Read the scores beside the losses.
//
// The engine ends its program on a position it refuses. It is sent only positions the
// chess core wrote: `normalizeFen` of a board that `validateFen` accepts, and the
// positions `applyMove` gives. A step that is not sound is left alone.
import {
  applyMove,
  normalizeFen,
  positionStatus,
  turnOf,
  validateFen,
  type Color,
  type MoveResult,
} from '@/chess';
import { formatScore, scoreWinPercent, toWhite, type Engine, type Score } from '@/engine';
import type { Step } from './schema';

/** How deep the engine looks at a position, and how many of its moves it reports on. */
export const REPORT_DEPTH = 14;
export const REPORT_LINES = 5;
/** A move that loses less than this many points against the best one is as good as the best. */
export const AS_GOOD = 3;

/** A move as the engine sees it. */
export interface RatedMove {
  san: string;
  /** The engine's score after the move, from the mover's side: '+7.0', '-0.4', 'M3'. */
  score: string;
  /** The chances of winning the move gives away against the best move, in points of 100. */
  loss: number;
}

/** What the engine thinks of a reply the lesson plays for the opponent. */
export interface ReplyReport {
  san: string;
  /** The only legal move. The engine is not asked about it. */
  forced: boolean;
  /** The reply the engine would play. */
  best: string;
  /** What the lesson's reply loses against it, from the opponent's side. */
  loss: number;
}

/** What the engine thinks of one position in which the learner moves. */
export interface PositionReport {
  fen: string;
  toMove: Color;
  /** In a line: which of the learner's moves this is, and how many there are. */
  learnerMove?: { number: number; of: number };
  best: RatedMove;
  /** The moves the step accepts. With `anyMate` the checkmates among the engine's lines are here too. */
  accepted: (RatedMove & { byAnyMate: boolean })[];
  /** Moves that are not accepted and lose less than `AS_GOOD` points. */
  missing: (RatedMove & { listedWrong: boolean })[];
  /** Every line the engine gave is as good as the best and the position has more moves: there may be more. */
  more: boolean;
  /** In a line: the reply that follows this move. */
  reply?: ReplyReport;
}

export interface StepReport {
  /** The number of the step, counted from 1. */
  step: number;
  type: Step['type'];
  /** One for a move step, one for each of the learner's moves in a line; none when skipped. */
  positions: PositionReport[];
  /** Why the step was left alone: it is not sound, and `validateLesson` says what is wrong. */
  skipped?: string;
}

/** The steps the engine has something to say about, each with its number in the lesson. */
export function analysedSteps(steps: Step[]): { number: number; step: Step }[] {
  if (!Array.isArray(steps)) return [];
  return steps.flatMap((step: unknown, index) => {
    const type = typeof step === 'object' && step !== null && 'type' in step ? step.type : null;
    return type === 'move' || type === 'line' ? [{ number: index + 1, step: step as Step }] : [];
  });
}

/**
 * A score from White's side as the side `mover` sees it. With it, `scoreWinPercent` gives
 * the mover's chances of winning and `formatScore` writes the mover's score.
 */
function forMover(score: Score, mover: Color): Score {
  // Turning a score round is the same sum in both directions.
  return toWhite(score, mover);
}

interface Rating {
  /** The engine's lines, best first, each with the move in SAN. */
  lines: (RatedMove & { win: number })[];
  /** The moves that were asked about, in the order they were given. */
  wanted: RatedMove[];
  /** How many legal moves the position has. */
  legal: number;
}

/**
 * Asks the engine about a legal position: its best `lines` moves, and each of the
 * `wanted` moves (in SAN, legal there). A wanted move that is not among the lines is
 * searched by itself, in the position it leads to.
 */
async function rate(engine: Engine, fen: string, wanted: string[], lines: number): Promise<Rating> {
  const mover = turnOf(fen);
  // A new game for every search: what the engine remembers of earlier positions would
  // change what it finds, and a report must not depend on which lessons ran before.
  await engine.newGame();
  const analysis = await engine.analyse(fen, { depth: REPORT_DEPTH, multipv: lines });
  const found = analysis.lines.flatMap((line) => {
    const move = applyMove(fen, line.pv[0]);
    const score = forMover(line.score, mover);
    return move ? [{ san: move.san, score: formatScore(score), win: scoreWinPercent(score) }] : [];
  });
  // A position with a legal move has a best one: this is for an engine that is not well.
  if (found.length === 0) throw new Error(`The engine gave no line of play for ${fen}`);
  const bestWin = found[0].win;
  const rated = found.map((line) => ({ ...line, loss: bestWin - line.win }));

  const asked: RatedMove[] = [];
  for (const san of wanted) {
    const known = rated.find((line) => line.san === san);
    if (known) {
      asked.push({ san, score: known.score, loss: known.loss });
      continue;
    }
    const after = applyMove(fen, san)?.fen;
    if (!after) continue; // Not legal: the caller has checked, so this does not happen.
    const score = await scoreAfter(engine, after, mover);
    // The engine ranked this move below its lines; a deeper look may still score it
    // a little above the best of them. That is not a loss.
    asked.push({
      san,
      score: formatScore(score),
      loss: Math.max(0, bestWin - scoreWinPercent(score)),
    });
  }
  return { lines: rated, wanted: asked, legal: positionStatus(fen).legalMoveCount };
}

/** The score of a position for `mover`, who has just moved there. */
async function scoreAfter(engine: Engine, fen: string, mover: Color): Promise<Score> {
  const status = positionStatus(fen);
  if (status.isCheckmate) return { type: 'mate', value: 1 };
  if (status.isStalemate) return { type: 'cp', value: 0 };
  await engine.newGame();
  // One move has been played, so one move less deep reaches as far.
  const analysis = await engine.analyse(fen, { depth: REPORT_DEPTH - 1, multipv: 1 });
  const score = forMover(analysis.lines[0]?.score ?? { type: 'cp', value: 0 }, mover);
  // A mate the mover gives is one move further away than it is from here.
  return score.type === 'mate' && score.value > 0
    ? { type: 'mate', value: score.value + 1 }
    : score;
}

/** Reports on a position in which the learner moves and `accept` lists the right moves. */
async function reportOnPosition(
  engine: Engine,
  fen: string,
  accept: string[],
  anyMate: boolean,
  wrong: string[],
): Promise<PositionReport> {
  const rating = await rate(engine, fen, accept, REPORT_LINES);
  const accepted = rating.wanted.map((move) => ({ ...move, byAnyMate: false }));
  const missing: PositionReport['missing'] = [];
  for (const { san, score, loss } of rating.lines) {
    if (accept.includes(san)) continue;
    if (anyMate && san.endsWith('#')) accepted.push({ san, score, loss, byAnyMate: true });
    else if (loss < AS_GOOD) missing.push({ san, score, loss, listedWrong: wrong.includes(san) });
  }
  const [best] = rating.lines;
  const last = rating.lines.at(-1);
  return {
    fen,
    toMove: turnOf(fen),
    best: { san: best.san, score: best.score, loss: 0 },
    accepted,
    missing,
    more:
      rating.lines.length === REPORT_LINES &&
      last !== undefined &&
      last.loss < AS_GOOD &&
      rating.legal > REPORT_LINES,
  };
}

/** Reports on a reply of a line, played in `fen` by the learner's opponent. */
async function reportOnReply(engine: Engine, fen: string, san: string): Promise<ReplyReport> {
  if (positionStatus(fen).legalMoveCount === 1) return { san, forced: true, best: san, loss: 0 };
  const rating = await rate(engine, fen, [san], 1);
  return { san, forced: false, best: rating.lines[0].san, loss: rating.wanted[0].loss };
}

/** The position of a step's board as the engine may be sent it, or null. */
function positionOf(step: Step): string | null {
  const board: unknown = 'board' in step ? step.board : undefined;
  const fen = typeof board === 'object' && board !== null && 'fen' in board ? board.fen : undefined;
  return typeof fen === 'string' && validateFen(fen).ok ? normalizeFen(fen) : null;
}

/** The moves in the order they are played from `fen`, or null when one is not legal or not written as chess.js writes it. */
function playLine(fen: string, moves: unknown): MoveResult[] | null {
  if (!Array.isArray(moves)) return null;
  const played: MoveResult[] = [];
  let position = fen;
  for (const text of moves as unknown[]) {
    const move = typeof text === 'string' ? applyMove(position, text) : null;
    if (!move || move.san !== text) return null;
    played.push(move);
    position = move.fen;
  }
  return played;
}

/**
 * What the engine thinks of a move step or a line step; `number` is the step's place in
 * its lesson, counted from 1. A step that `validateLesson` finds fault with in its board
 * or its moves is not sent to the engine: the report says that it was skipped.
 */
export async function reportOnStep(
  engine: Engine,
  step: Step,
  number: number,
): Promise<StepReport> {
  const report: StepReport = { step: number, type: step.type, positions: [] };
  const skip = (reason: string): StepReport => ({ ...report, skipped: reason });
  const fen = positionOf(step);
  if (fen === null) return skip('its board is not a legal position');

  if (step.type === 'move') {
    const accept = playableMoves(fen, step.accept);
    if (!accept || accept.length === 0)
      return skip('its accepted moves are not all legal and written as chess.js writes them');
    const wrong = (Array.isArray(step.wrong) ? step.wrong : []).map((entry) => entry?.move);
    report.positions.push(
      await reportOnPosition(engine, fen, accept, step.anyMate === true, wrong),
    );
  } else if (step.type === 'line') {
    const line = playLine(fen, step.moves);
    if (!line || line.length === 0)
      return skip('its moves are not all legal and written as chess.js writes them');
    const learnerMoves = Math.ceil(line.length / 2);
    let position = fen;
    for (const [index, move] of line.entries()) {
      if (index % 2 === 0) {
        const reported = await reportOnPosition(engine, position, [move.san], false, []);
        report.positions.push({
          ...reported,
          learnerMove: { number: index / 2 + 1, of: learnerMoves },
        });
      } else {
        const last = report.positions[report.positions.length - 1];
        last.reply = await reportOnReply(engine, position, move.san);
      }
      position = move.fen;
    }
  }
  return report;
}

/** The accepted moves of a move step, when every one of them is legal in `fen` and written as chess.js writes it. */
function playableMoves(fen: string, accept: unknown): string[] | null {
  if (!Array.isArray(accept)) return null;
  const moves = accept as unknown[];
  const playable = moves.every(
    (text) => typeof text === 'string' && applyMove(fen, text)?.san === text,
  );
  return playable ? (moves as string[]) : null;
}

// ---------------------------------------------------------------------------------------
// The report as text

const LABEL_WIDTH = 25;
const MOVE_WIDTH = 8;
const SCORE_WIDTH = 7;

/** One row of a position's table: what the move is, the move, its score, its loss and a remark. */
function row(label: string, move: RatedMove, loss: boolean, remark = ''): string {
  const cells = [
    `  ${label.padEnd(LABEL_WIDTH)}${move.san.padEnd(MOVE_WIDTH)}${move.score.padEnd(SCORE_WIDTH)}`,
    loss ? `loses ${move.loss.toFixed(1).padStart(4)}` : '',
    remark ? `   <- ${remark}` : '',
  ];
  return cells.join('').trimEnd();
}

function formatReply(reply: ReplyReport): string {
  const verdict = reply.forced
    ? 'forced: the only legal move'
    : reply.best === reply.san
      ? "the engine's choice as well"
      : `loses ${reply.loss.toFixed(1)} against ${reply.best}, the reply the engine would play`;
  return `  ${'the reply'.padEnd(LABEL_WIDTH)}${reply.san.padEnd(MOVE_WIDTH)}${verdict}`;
}

function formatPosition(lessonId: string, report: StepReport, position: PositionReport): string {
  const { learnerMove } = position;
  const lines = [
    [
      `${lessonId}, step ${report.step} (${report.type})`,
      ...(learnerMove ? [`move ${learnerMove.number} of ${learnerMove.of}`] : []),
      `${position.toMove === 'w' ? 'White' : 'Black'} to move: ${position.fen}`,
    ].join(', '),
    row("engine's best", position.best, false),
  ];
  for (const move of position.accepted) {
    const remark = move.byAnyMate
      ? 'a checkmate, accepted by anyMate'
      : move.loss >= AS_GOOD
        ? `${AS_GOOD} or more: is this an answer?`
        : '';
    lines.push(row('accepted', move, true, remark));
  }
  for (const move of position.missing) {
    const remark = move.listedWrong ? 'has feedback as a wrong move' : '';
    lines.push(row('possible missing answer', move, true, remark));
  }
  if (position.missing.length === 0) lines.push('  possible missing answers: none');
  if (position.more) {
    lines.push(
      `  (all five lines are within ${AS_GOOD} points of the best: more moves may be as good)`,
    );
  }
  if (position.reply) lines.push(formatReply(position.reply));
  return lines.join('\n');
}

/**
 * A step's report as text: a short table for each position, a blank line between the
 * positions of a line. Scores and losses are from the side of whoever moves.
 */
export function formatStepReport(lessonId: string, report: StepReport): string {
  if (report.skipped) {
    return `${lessonId}, step ${report.step} (${report.type}): not analysed, because ${report.skipped}`;
  }
  return report.positions
    .map((position) => formatPosition(lessonId, report, position))
    .join('\n\n');
}
