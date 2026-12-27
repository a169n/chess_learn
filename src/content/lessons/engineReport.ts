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
// nothing. Read the scores beside the losses. Forced mates all count as certain wins, so
// they are told apart by their length: where the best move mates, only a move that mates
// as fast is as good as the best. That keeps the slower mates out of the report on an
// exercise whose answer is the mate. An exercise that itself accepts less (a slower mate,
// or a move that wins without one) is measured by what it accepts: see `mateToMatch`.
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
  /** In a line: the place of the learner's move among the moves of the line, counted from 1, and how many there are. */
  lineMove?: { number: number; of: number };
  best: RatedMove;
  /**
   * The moves the step accepts. With `anyMate` the checkmates among the engine's lines are
   * here too. `matesLater` marks a move that loses next to nothing in chances of winning
   * although the best move mates sooner, or mates where this one does not.
   */
  accepted: (RatedMove & { byAnyMate: boolean; matesLater: boolean })[];
  /**
   * Moves that are not accepted and answer the exercise as well as the best move or as
   * well as a move it accepts: they lose less than `AS_GOOD` points and, where the best
   * move mates, mate as fast as the step asks (`mateToMatch`). `matesLater` marks the ones
   * that are here only because the step accepts a move of their kind.
   */
  missing: (RatedMove & { listedWrong: boolean; matesLater: boolean })[];
  /** Every line the engine gave is such a move or an accepted one, and the position has more moves: there may be more. */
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

/** A rated move with the length of the forced mate it leads to. */
interface Rated extends RatedMove {
  /**
   * The moves to a forced mate: above zero when the mover gives it, below zero when the
   * mover suffers it, null when the engine sees none.
   */
  mate: number | null;
}

interface Rating {
  /** The engine's lines, best first, each with the move in SAN. */
  lines: Rated[];
  /** The moves that were asked about, in the order they were given. */
  wanted: Rated[];
  /** How many legal moves the position has. */
  legal: number;
}

/** A move with a score from the mover's side, against the chances of winning of the best move. */
function rated(san: string, score: Score, bestWin: number): Rated {
  return {
    san,
    score: formatScore(score),
    // The engine ranks a move it was not asked to rank below its lines; a search of that
    // move alone may still score it a little above the best of them. That is not a loss.
    loss: Math.max(0, bestWin - scoreWinPercent(score)),
    mate: score.type === 'mate' ? score.value : null,
  };
}

/**
 * Whether a move is good enough: it gives away fewer than `AS_GOOD` points, and it mates
 * within `mate` moves where that is asked (`mate` is the length of a forced mate as
 * `Rated.mate` gives it, or null when the move need not mate).
 *
 * With the best move's own mate this asks whether a move is as good as the best. (Where
 * every move is mated, whether it holds out as long.)
 */
function isAsGood(move: Rated, mate: number | null): boolean {
  if (move.loss >= AS_GOOD) return false;
  if (mate === null) return true;
  // Moves that lead to the same certain end are told apart by its length. The smaller
  // number is the better one either way: a mate given sooner (1 before 3), a mate
  // suffered later (-5 before -3).
  return move.mate !== null && move.mate <= mate;
}

/**
 * How fast a move has to mate to answer an exercise as well as the exercise asks: the
 * `mate` for `isAsGood`. null when it need not mate.
 *
 * Where the best move mates, that is as fast as the best move, as long as the exercise
 * is about the mate. An exercise that accepts less sets its own mark: the slowest mate
 * among its answers, or no mate at all when it accepts a move that wins without one. A
 * learner who does as well as an accepted answer cannot be told that the move is wrong,
 * so such moves may be missing answers too. (Only answers within `AS_GOOD` points of the
 * best move count here: what the report doubts to be an answer sets no mark.)
 */
function mateToMatch(best: Rated, accepted: Rated[]): number | null {
  if (best.mate === null) return null;
  let slowest = best.mate;
  for (const move of accepted) {
    if (move.loss >= AS_GOOD) continue;
    if (move.mate === null) return null;
    slowest = Math.max(slowest, move.mate);
  }
  return slowest;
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
    return move ? [{ san: move.san, score: forMover(line.score, mover) }] : [];
  });
  // A position with a legal move has a best one: this is for an engine that is not well.
  if (found.length === 0) throw new Error(`The engine gave no line of play for ${fen}`);
  const bestWin = scoreWinPercent(found[0].score);
  const lineMoves = found.map((line) => rated(line.san, line.score, bestWin));

  const asked: Rated[] = [];
  for (const san of wanted) {
    const known = lineMoves.find((line) => line.san === san);
    const after = applyMove(fen, san)?.fen;
    if (known) asked.push(known);
    else if (after) asked.push(rated(san, await scoreAfter(engine, after, mover), bestWin));
  }
  return { lines: lineMoves, wanted: asked, legal: positionStatus(fen).legalMoveCount };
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
  const [best] = rating.lines;
  // Not as good as the best only because of the mate: the loss itself is small.
  const matesLater = (move: Rated): boolean => move.loss < AS_GOOD && !isAsGood(move, best.mate);
  const accepted: PositionReport['accepted'] = rating.wanted.map((move) => ({
    san: move.san,
    score: move.score,
    loss: move.loss,
    byAnyMate: false,
    matesLater: matesLater(move),
  }));
  const mate = mateToMatch(best, rating.wanted);
  const missing: PositionReport['missing'] = [];
  for (const line of rating.lines) {
    const { san, score, loss } = line;
    if (accept.includes(san)) continue;
    if (anyMate && san.endsWith('#')) {
      accepted.push({ san, score, loss, byAnyMate: true, matesLater: false });
    } else if (isAsGood(line, mate)) {
      const listedWrong = wrong.includes(san);
      missing.push({ san, score, loss, listedWrong, matesLater: matesLater(line) });
    }
  }
  return {
    fen,
    toMove: turnOf(fen),
    best: { san: best.san, score: best.score, loss: 0 },
    accepted,
    missing,
    more:
      rating.lines.length === REPORT_LINES &&
      isAsGood(rating.lines[REPORT_LINES - 1], mate) &&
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
    let position = fen;
    for (const [index, move] of line.entries()) {
      if (index % 2 === 0) {
        const reported = await reportOnPosition(engine, position, [move.san], false, []);
        report.positions.push({
          ...reported,
          lineMove: { number: index + 1, of: line.length },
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

function formatReply(reply: ReplyReport, number: number): string {
  const verdict = reply.forced
    ? 'forced: the only legal move'
    : reply.best === reply.san
      ? "the engine's choice as well"
      : `loses ${reply.loss.toFixed(1)} against ${reply.best}, the reply the engine would play`;
  return `  ${`the reply, move ${number}`.padEnd(LABEL_WIDTH)}${reply.san.padEnd(MOVE_WIDTH)}${verdict}`;
}

function formatPosition(lessonId: string, report: StepReport, position: PositionReport): string {
  const { lineMove } = position;
  const lines = [
    [
      `${lessonId}, step ${report.step} (${report.type})`,
      ...(lineMove ? [`move ${lineMove.number} of ${lineMove.of}`] : []),
      `${position.toMove === 'w' ? 'White' : 'Black'} to move: ${position.fen}`,
    ].join(', '),
    row("engine's best", position.best, false),
  ];
  for (const move of position.accepted) {
    const remark = move.byAnyMate
      ? 'a checkmate, accepted by anyMate'
      : move.loss >= AS_GOOD
        ? `${AS_GOOD} or more: is this an answer?`
        : move.matesLater
          ? 'the best move mates sooner'
          : '';
    lines.push(row('accepted', move, true, remark));
  }
  for (const move of position.missing) {
    const remarks = [
      ...(move.listedWrong ? ['has feedback as a wrong move'] : []),
      ...(move.matesLater ? ['the best move mates sooner'] : []),
    ];
    lines.push(row('possible missing answer', move, true, remarks.join('; ')));
  }
  if (position.missing.length === 0) lines.push('  possible missing answers: none');
  if (position.more) {
    lines.push(`  (all five lines are good enough for an answer: more moves may be)`);
  }
  if (position.reply) lines.push(formatReply(position.reply, (lineMove?.number ?? 0) + 1));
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
