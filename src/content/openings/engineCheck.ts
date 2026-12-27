// What the engine says of an opening: for `npm run openings:check`, never for the site.
//
// It looks at every move of every line twice. Deeply at the moves of the lines and at those the
// author has written about: nothing that is clearly bad is taught, no good move is called wrong,
// and a mistake of the opponent's is called one. And less deeply at every other legal move of the
// learner: that becomes the file of answers the trainer reads (answers.ts).
//
// Scores here are centipawns from the learner's side.
import { applyMove, epdOf, materialBalance, positionStatus, turnOf, type Color } from '@/chess';
import { toWhite, type Engine, type Score } from '@/engine';
import { writeAnswer, type Answer, type AnswerFile, type Loss } from './answers';
import { placeOf, type PlayedLine, type Ply } from './lines';
import { isBadHabit, whyOf } from './reasons';
import type { Taught } from './taught';

const DEEP = 18;
const WIDE = 13;
/** More lines than any position has moves. */
const ALL_MOVES = 250;

/** What a move of the learner may lose against the best one, unless the text says it is an offer. */
export const MOST_LOSS = 60;
/** A line may end this much worse for the learner, and no more. */
const WORST_END = -80;
/** The opponent's move that loses this is a mistake, and the author has to say so. */
const MISTAKE = 120;
/** One that is called a mistake loses at least this. */
const LEAST_MISTAKE = 60;
/** What a move the author calls wrong loses at least, against the one of the line. */
const LEAST_WRONG = 30;
/**
 * What any other move may lose and still be good, or playable: against the best move there is,
 * not against that of the line. Where the line itself gives something away (a gambit, a quiet
 * defence), nearly everything is as good as its move, and a2-a3 would be praised.
 */
const GOOD = 35;
const PLAYABLE = 90;

const MATE = 10_000;

/** What was found out earlier, by position and depth: a second run asks only what is new. */
export type Memory = Record<string, { moves: string[]; score: Score }[]>;

export class Rater {
  readonly asked: Memory = {};

  constructor(
    private readonly engine: () => Promise<Engine>,
    private readonly memory: Memory,
  ) {}

  /** The best `width` lines of a position, scores from White's side, moves in UCI. */
  async lines(fen: string, depth: number, width: number): Promise<Memory[string]> {
    const key = `${epdOf(fen)} d${depth} w${width}`;
    let found = this.asked[key] ?? this.memory[key];
    if (!found) {
      const engine = await this.engine();
      await engine.newGame();
      const { lines } = await engine.analyse(fen, { depth, multipv: width });
      found = lines.map(({ pv, score }) => ({ moves: pv.slice(0, 9), score }));
    }
    this.asked[key] = found;
    return found;
  }

  /** The score of a position for `side`, in centipawns; a mate is a very large number. */
  async score(fen: string, side: Color, depth: number): Promise<number> {
    const status = positionStatus(fen);
    if (status.isCheckmate) return status.turn === side ? -MATE : MATE;
    if (status.legalMoveCount === 0) return 0;
    const [best] = await this.lines(fen, depth, 1);
    return centipawns(best?.score ?? { type: 'cp', value: 0 }, side);
  }
}

function centipawns(white: Score, side: Color): number {
  const { type, value } = toWhite(white, side);
  if (type === 'cp') return value;
  return value > 0 ? MATE - value : -MATE - value;
}

export interface MoveReport {
  line: string;
  place: string;
  byLearner: boolean;
  score: number;
  loss: number;
  best: string;
  remark: string;
}

export interface EngineReport {
  moves: MoveReport[];
  ends: { line: string; score: number }[];
  problems: string[];
  answers: AnswerFile;
}

/** Asks about every line. `lines` are those that can be played (`playableLines`). */
export async function engineReport(
  lines: PlayedLine[],
  side: 'white' | 'black',
  rater: Rater,
  taught: Taught,
): Promise<EngineReport> {
  const learner: Color = side === 'white' ? 'w' : 'b';
  const report: EngineReport = { moves: [], ends: [], problems: [], answers: {} };
  for (const { line, plies, start } of lines) {
    for (const [index, ply] of plies.entries()) {
      if (index < start) continue;
      const where = `line ${line.id}, ${placeOf(ply.ply, ply.move.san)}`;
      const rated = await rateMove(rater, ply);
      const problems = ply.byLearner
        ? await learnerProblems(rater, ply, rated)
        : opponentProblems(ply, rated);
      report.problems.push(...problems.map((text) => `${where}: ${text}`));
      report.moves.push({
        line: line.id,
        place: placeOf(ply.ply, ply.move.san),
        byLearner: ply.byLearner,
        score: ply.byLearner ? rated.score : -rated.score,
        loss: rated.loss,
        best: rated.best,
        remark: [ply.move.offer && 'offer', ply.move.mistake && 'mistake'].filter(Boolean).join(),
      });
      const key = epdOf(ply.before);
      if (ply.byLearner)
        report.answers[key] ??= await answersTo(rater, ply, taught, plies[index - 1]);
    }
    const last = plies.at(-1)!;
    const score = await rater.score(last.played.fen, learner, DEEP - 1);
    report.ends.push({ line: line.id, score });
    if (score < WORST_END) {
      report.problems.push(
        `line ${line.id}: it ends worse for the learner (${pawns(score)}): stop earlier or choose another way`,
      );
    }
  }
  return report;
}

interface Rated {
  /** For the side that moves. */
  score: number;
  loss: number;
  best: string;
}

async function rateMove(rater: Rater, { before, played }: Ply): Promise<Rated> {
  const side = turnOf(before);
  const [first] = await rater.lines(before, DEEP, 1);
  const best = applyMove(before, first.moves[0])!.san;
  const top = centipawns(first.score, side);
  const score = best === played.san ? top : await rater.score(played.fen, side, DEEP - 1);
  return { score, loss: Math.max(0, top - score), best };
}

async function learnerProblems(rater: Rater, ply: Ply, rated: Rated): Promise<string[]> {
  const { before, move } = ply;
  const problems: string[] = [];
  if (rated.loss > MOST_LOSS && !move.offer) {
    problems.push(
      `loses ${rated.loss} centipawns against ${rated.best}: teach another move, or mark an offer`,
    );
  }
  const side = turnOf(before);
  const lossOf = async (san: string) => {
    const fen = applyMove(before, san)?.fen;
    return fen === undefined ? 0 : rated.score - (await rater.score(fen, side, DEEP - 1));
  };
  for (const { san } of move.also ?? []) {
    const loss = await lossOf(san);
    if (loss > MOST_LOSS) problems.push(`${san} is called good and loses ${loss} against it`);
  }
  for (const { san, risky } of move.wrong ?? []) {
    if (risky) continue;
    const loss = await lossOf(san);
    if (loss < LEAST_WRONG) {
      problems.push(`${san} is called wrong and loses only ${loss}: is it not a good move (also)?`);
    }
  }
  return problems;
}

function opponentProblems({ move }: Ply, { loss, best }: Rated): string[] {
  if (move.mistake && loss < LEAST_MISTAKE) {
    return [`is called a mistake and loses only ${loss} against ${best}`];
  }
  if (!move.mistake && loss > MISTAKE) {
    return [`loses ${loss} against ${best}: mark it as a mistake and say so, or play a better one`];
  }
  return [];
}

/** The answers to every legal move but the one of the line and those the author wrote about. */
async function answersTo(
  rater: Rater,
  ply: Ply,
  taught: Taught,
  last: Ply | undefined,
): Promise<Record<string, string>> {
  const { before, played, move } = ply;
  const side = turnOf(before);
  const all = (await rater.lines(before, WIDE, ALL_MOVES)).map(({ moves, score }) => ({
    played: applyMove(before, moves[0])!,
    moves,
    score: centipawns(score, side),
  }));
  const own = all.find((each) => each.played.san === played.san)!;
  const best = Math.max(...all.map(({ score }) => score));
  const written = [...(move.also ?? []), ...(move.wrong ?? [])].map(({ san }) => san);
  const base = balanceLost(before, own.moves, side) ?? 0;

  const answers: Record<string, string> = {};
  for (const each of all) {
    const { moves, score } = each;
    const { san, fen } = each.played;
    if (san === own.played.san || written.includes(san)) continue;
    const loss = best - score;
    const reply = moves[1] && applyMove(fen, moves[1])?.san;
    const isGood = taught(before, san) || (loss <= GOOD && !isBadHabit(each.played, before));
    const answer: Answer = isGood
      ? { verdict: 'good' }
      : { verdict: loss < PLAYABLE ? 'playable' : 'bad', ...(reply && { reply }) };
    if (answer.verdict === 'bad' && reply) {
      const lost =
        score < -MATE / 2 ? '#' : lossOf(balanceLost(before, moves, side), base, own.score - score);
      if (lost) answer.lost = lost;
    }
    const why = whyOf(before, each, own, { isGood, lost: answer.lost }, last?.played);
    if (why) answer.why = why;
    answers[san] = writeAnswer(answer);
  }
  return answers;
}

/**
 * How much material `side` has lost once the captures that follow a move are over: the first
 * position after a reply of the opponent's in which nothing is taken next. null: not seen.
 */
function balanceLost(before: string, moves: string[], side: Color): number | null {
  const sign = side === 'w' ? 1 : -1;
  const start = sign * materialBalance(before);
  let fen = before;
  for (const [index, uci] of moves.entries()) {
    const played = applyMove(fen, uci);
    if (!played) return null;
    fen = played.fen;
    const next = moves[index + 1] && applyMove(fen, moves[index + 1]);
    // After a move of `side`: whatever hung could have been taken back.
    if (index >= 2 && index % 2 === 0 && next && !next.isCapture && !played.isCheck) {
      return start - sign * materialBalance(fen);
    }
  }
  return null;
}

/** What may be said to be lost: only what is gone from the board and shows in the score, too. */
function lossOf(lost: number | null, base: number, loss: number): Loss | null {
  if (lost === null) return null;
  // The line itself may give a pawn for a while: a piece that is lost is a piece all the same, but
  // a pawn is only lost where the line keeps it.
  const more = lost >= 3 && lost - base >= 2 ? lost : Math.min(lost, lost - base);
  if (more >= 8 && loss > 500) return 'q';
  if (more >= 5 && loss > 300) return 'r';
  if (more >= 3 && loss > 180) return 'm';
  if (more === 2) return 'x';
  return more === 1 ? 'p' : null;
}

const pawns = (score: number) =>
  Math.abs(score) > MATE / 2 ? (score > 0 ? 'mate' : '-mate') : (score / 100).toFixed(2);

/** The report as an author reads it: every line as a table, the learner's scores. */
export function formatEngineReport({ moves, ends }: EngineReport): string {
  return ends
    .map(({ line, score }) => {
      const rows = moves
        .filter((each) => each.line === line)
        .map(({ place, byLearner, score: at, loss, best, remark }) =>
          [
            `  ${byLearner ? '*' : ' '} ${place.padEnd(14)}`,
            pawns(at).padStart(6),
            loss > 0 ? `  loses ${String(loss).padStart(4)} (${best})` : '',
            remark ? `  [${remark}]` : '',
          ].join(''),
        );
      return [
        `${line}  (* the learner)`,
        ...rows,
        `    at the end   ${pawns(score).padStart(6)}`,
      ].join('\n');
    })
    .join('\n\n');
}

/** The file of answers as it is written: a line for each position. */
export function formatAnswers(answers: AnswerFile): string {
  const rows = Object.entries(answers).map(
    ([key, moves]) => `${JSON.stringify(key)}: ${JSON.stringify(moves)}`,
  );
  return `{\n${rows.join(',\n')}\n}\n`;
}
