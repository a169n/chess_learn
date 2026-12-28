// Which error of a game becomes a puzzle, and what it asks. No DOM; the engine is a parameter.
//
// The two lines that a review keeps do not say how many moves are right, so the position is looked
// at again: depth 12, six lines. A move is right within 5 points of the best, near within 10, and
// wrong otherwise ("points" are chances of winning; the learner never sees them). A move that does
// what was asked is never called wrong: it is near when it wins something too, saves the piece
// that was to be saved, or leaves the game as good as won. At most three moves may be right and
// five right or near: so six lines judge every answer, and whoever solves the puzzle waits for no
// engine.
//
// There are two questions. `find`: the better move in place of the learner's own. `punish`: what
// the opponent plays after it, where there was nothing to find before it: a piece that was put
// where it can be taken, say. The rule was read by hand against 200 errors and corrected each time;
// docs/superpowers/specs/2026-12-27-own-mistakes-design.md has the figures.
import {
  PIECE_VALUE,
  epdOf,
  legalDests,
  positionStatus,
  turnOf,
  validateFen,
  type Color,
  type MoveResult,
} from '@/chess';
import { scoreWinPercent, type Score } from '@/engine';
import { goalOf } from '@/features/puzzles/goal';
import { asIfToMove, piecesOf, playLine, threatTo } from '@/review';
import type { MistakeGoal, MistakePuzzle } from '@/storage';
import { WORTH, gainOf, spoilsOf, type Gain } from './gain';

export interface Line {
  /** From White's side. */
  score: Score;
  pv: string[];
}

/** Asks the engine about a position. */
export type Ask = (fen: string, limits: { depth: number; multipv: number }) => Promise<Line[]>;

/** An error of the learner's, as the review knows it. */
export interface ErrorInGame {
  /** The move of the opponent's before it. null: the game begins with the error. */
  before: MoveResult | null;
  /** The learner's move before that one. */
  earlier: MoveResult | null;
  /** The position before that move. */
  start: string | null;
  played: MoveResult;
  fenBefore: string;
  /** The learner's chances of winning before and after it, 0 to 100. */
  winBefore: number;
  winAfter: number;
  /** The opponent can give mate after it. */
  allowsMate: boolean;
  /** The engine's best line after it. */
  answer: string[];
  /** What the opponent played then, and the best line after that. */
  next: string | null;
  afterNext: string[];
}

export type Verdict = { puzzle: MistakePuzzle } | { no: string };

const DEPTH = 12;
const LINES = 6;
/** How many points behind the best move. */
const RIGHT = 5;
const NEAR = 10;
/** A move that does what was asked may be so far behind. */
const NEAR_ENOUGH = 20;
/** From here on the game is as good as won. */
const WON = 85;
/** A mate in more moves than this is a win like any other. */
const MATE = 3;
/** Moves of the learner's in one puzzle. */
const LONGEST = 3;
/** So much of the answer to the move of the game is kept: enough to say why it was wrong. */
const REPLY = 6;

const other = (color: Color): Color => (color === 'w' ? 'b' : 'w');

const legalMoves = (fen: string) =>
  [...legalDests(fen).values()].reduce((sum, squares) => sum + squares.length, 0);

/** The chances of the side to move. */
const winOf = (fen: string, score: Score) =>
  turnOf(fen) === 'w' ? scoreWinPercent(score) : 100 - scoreWinPercent(score);

/** In how many moves the side to move gives mate; 0 or less when it does not. */
const mateOf = (fen: string, { type, value }: Score) =>
  type !== 'mate' ? 0 : turnOf(fen) === 'w' ? value : -value;

const isUnderPromotion = ({ promotion }: MoveResult) => !!promotion && promotion !== 'q';

/**
 * What the opponent's last move has taken, in pawns: whoever only takes back wins nothing. Not where
 * it was itself the answer to a capture on that square: that exchange is over.
 */
function justLost(before: MoveResult | null, earlier: MoveResult | null): number {
  if (!before?.captured) return 0;
  const got = earlier?.captured && earlier.to === before.to ? PIECE_VALUE[earlier.captured] : 0;
  return Math.max(0, PIECE_VALUE[before.captured] - got);
}

interface Eve {
  before: MoveResult | null;
  /** What `justLost` says of it. */
  lost: number;
}

/** What the gain of a line is called. null: it is only pawns. */
function prizeOf(
  line: MoveResult[],
  { at, now: won, kept }: Gain,
  { before, lost }: Eve,
): MistakeGoal | null {
  const upTo = line.slice(0, at + 1);
  const side = line[0].color;
  if (goalOf([before ?? line[0], ...upTo]).kind === 'promote') return { kind: 'promote' };
  if (before?.captured && kept - lost < WORTH) return { kind: 'retake', piece: before.captured };
  const now = won - lost;
  const best = spoilsOf(upTo, side);
  if (best === null) return null;
  if (best && (PIECE_VALUE[best] <= now + 1 || (best === 'q' && won >= 4))) {
    return { kind: 'win', piece: best };
  }
  return { kind: best === 'r' && now <= 2 ? 'exchange' : 'material' };
}

/** Whether the first move of a line loses no more than it takes. */
function isSafe(line: MoveResult[]): boolean {
  const [{ captured, color }] = line;
  return gainOf(line.slice(1), other(color)).kept - (captured ? PIECE_VALUE[captured] : 0) < WORTH;
}

/**
 * The moves that do what was asked, whatever else is better: they are not far behind, and `does` says
 * so of their lines. When the last of the six is not far behind either, there may be more of them.
 */
async function alsoGood(
  ask: Ask,
  fen: string,
  { lines, win }: Pick<Question, 'lines' | 'win'>,
  does: (line: MoveResult[]) => boolean,
): Promise<string[]> {
  const isClose = ({ score }: Line) => win - winOf(fen, score) <= NEAR_ENOUGH;
  const isAll = lines.length < LINES || !isClose(lines[lines.length - 1]);
  const all = isAll ? lines : await ask(fen, { depth: DEPTH, multipv: 2 * LINES });
  return all
    .filter((line) => isClose(line) && does(playLine(fen, line.pv, 10)))
    .map(({ pv }) => pv[0]);
}

interface Question {
  right: string[];
  near: string[];
  /** What the engine said. */
  lines: Line[];
  /** What is won; null: nothing, the move is only much better than the others. */
  goal: MistakeGoal | null;
  /** The solution, and what follows until it is won. */
  moves: string[];
  rest: string[];
  win: number;
  kept: number;
  at: number;
  /** The solution leaves a piece where it can be taken, or gives something up. */
  isLoose: boolean;
}

/** What a position asks of the side to move, or why it asks nothing. */
async function questionAt(
  ask: Ask,
  fen: string,
  eve: Eve,
  { played, mostRight, leastWin }: { played: string | null; mostRight: number; leastWin: number },
): Promise<Question | { no: string }> {
  const lines = await ask(fen, { depth: DEPTH, multipv: LINES });
  if (lines.length === 0) return { no: 'over' };
  const wins = lines.map(({ score }) => winOf(fen, score));
  const [win] = wins;
  const mate = mateOf(fen, lines[0].score);
  if (win < leastWin) return { no: 'lost' };
  const isMate = mate > 0 && mate <= MATE;
  const me = turnOf(fen);

  const read = lines.map(({ score, pv }, i) => {
    const line = playLine(fen, pv, 10);
    const mates = mateOf(fen, score);
    const gain = gainOf(line, me);
    const behind = win - wins[i];
    const isRight = isMate ? mates > 0 && mates <= mate : behind <= RIGHT;
    // Not the best and no mistake either: it costs little, wins something, too, or leaves a game
    // that is won. Where there is a mate only a mate is one.
    const isNear =
      !isRight &&
      (behind <= NEAR ||
        (isMate ? mates > 0 : wins[i] >= WON || (gain.kept >= WORTH && behind <= NEAR_ENOUGH)));
    return { uci: pv[0], line, gain, isRight, isNear };
  });
  if (read.some(({ line }) => line.length === 0)) return { no: 'unreadable' };
  const right = read.filter(({ isRight }) => isRight);
  const near = read.filter(({ isNear }) => isNear).map(({ uci }) => uci);
  const good = [...right.map(({ uci }) => uci), ...near];
  if (played && good.includes(played)) return { no: 'played well' };
  if (right.length > mostRight || good.length >= LINES) return { no: 'many' };

  // The plainest of the right moves is the solution: the one that has its gain first.
  const late = ({ gain: { at } }: (typeof right)[number]) => (at < 0 ? Infinity : at);
  const plain = right.filter(({ line }) => !isUnderPromotion(line[0]));
  if (plain.length === 0) return { no: 'under-promotion' };
  const best = isMate
    ? plain[0]
    : plain.reduce((one, each) => (late(each) < late(one) ? each : one));
  const { line, gain } = best;

  let goal: MistakeGoal | null = null;
  let last = 0;
  if (isMate) {
    goal = { kind: 'mate', moves: mate };
    last = mate * 2 - 2;
  } else if (gain.at >= 0) {
    goal = prizeOf(line, gain, eve);
    if (!goal) return { no: 'pawns' };
    last = gain.at;
    const prizes = right.flatMap((each) =>
      each.gain.at < 0 ? [] : [prizeOf(each.line, each.gain, eve)],
    );
    const pieces = prizes.map((prize) => (prize?.kind === 'win' ? prize.piece : null));
    if (goal.kind === 'win' && pieces.some((piece) => piece && piece !== pieces[0])) {
      goal = { kind: 'piece' };
    }
  }

  if (goal && !isMate) {
    const also = await alsoGood(ask, fen, { lines, win }, (each) => gainOf(each, me).kept >= WORTH);
    near.push(...also.filter((uci) => !good.includes(uci)));
    if (right.length + near.length >= LINES) return { no: 'many' };
    if (played && near.includes(played)) return { no: 'played well' };
  }

  // The line goes on for as long as the learner's next move is the only good one.
  let length = 1;
  while (right.length === 1 && length <= last && length < LONGEST * 2 - 1) {
    const answer = line[length];
    const next = line[length + 1];
    // A knight or a rook in place of a queen is more than there was to see.
    if (!next || isUnderPromotion(next)) break;
    const two = await ask(answer.fen, { depth: DEPTH, multipv: 2 });
    if (two[0]?.pv[0] !== next.uci) break;
    if (two.length > 1) {
      const isAlso = isMate
        ? mateOf(answer.fen, two[1].score) > 0
        : winOf(answer.fen, two[0].score) - winOf(answer.fen, two[1].score) < NEAR;
      if (isAlso) break;
    }
    length += 2;
  }

  // A gain that comes behind a quiet move, or later than the learner goes, is seen by nobody.
  const [first] = line;
  const isForcing = first.isCheck || (first.captured !== undefined && first.captured !== 'p');
  if (goal && !isMate) {
    const tooLate = gain.at > (isForcing ? length + 1 : length - 1);
    if (tooLate || (gain.at > 0 && !isForcing && goal.kind !== 'promote')) return { no: 'late' };
  }
  const hangs = piecesOf(first.fen).some(
    ({ color, type, square }) =>
      color === me && !'kp'.includes(type) && threatTo(first.fen, square) >= WORTH,
  );
  return {
    ...{ right: right.map(({ uci }) => uci), near, goal, win, lines },
    ...{ kept: gain.kept, at: gain.at },
    moves: line.slice(0, length).map(({ uci }) => uci),
    rest: line.slice(length, Math.max(length, last + 1)).map(({ uci }) => uci),
    isLoose: hangs || gainOf(line.slice(1), other(me)).kept >= WORTH,
  };
}

/**
 * What threatens the side to move: a mate, or the loss of a piece. The turn is passed on to see it.
 * That must never happen while the king is in check: the engine would end for good.
 */
export async function dangerAt(ask: Ask, fen: string): Promise<MistakeGoal | null> {
  if (positionStatus(fen).inCheck) return null;
  const me = turnOf(fen);
  const passed = asIfToMove(fen, other(me));
  if (!validateFen(passed).ok) return null;
  const [threat] = await ask(passed, { depth: DEPTH, multipv: 1 });
  if (!threat) return null;
  const mate = mateOf(passed, threat.score);
  if (mate > 0 && mate <= MATE) return { kind: 'stop-mate' };
  const attacked = piecesOf(fen)
    .filter(({ color, type }) => color === me && !'kp'.includes(type))
    .filter(({ square }) => threatTo(fen, square) >= WORTH)
    .sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type]);
  const [first] = attacked;
  if (!first) return null;
  return { kind: 'save', piece: first.type, square: first.square, many: attacked.length > 1 };
}

/** The puzzle that an error gives, or why it gives none. */
export async function puzzleOf(error: ErrorInGame, ask: Ask): Promise<Verdict> {
  const { before, earlier, start, played, fenBefore, winBefore, winAfter } = error;
  if (winBefore < 25) return { no: 'lost before' };
  if (winAfter >= WON) return { no: 'won anyway' };
  const took = played.captured ? PIECE_VALUE[played.captured] : 0;

  const eve = { before, lost: justLost(before, earlier) };
  const find = await questionAt(ask, fenBefore, eve, {
    ...{ played: played.uci, mostRight: 3, leastWin: 30 },
  });
  let why = 'no' in find ? find.no : 'nothing to find';
  if (!('no' in find) && before && start && find.win - winAfter >= 10) {
    const puzzle = (goal: MistakeGoal, near = find.near): Verdict => ({
      puzzle: {
        ...{ id: epdOf(fenBefore), ask: 'find', fen: start, goal },
        ...{ moves: [before.uci, ...find.moves], rest: find.rest },
        ...{ right: find.right, near },
        ...{ played: played.uci, reply: error.answer.slice(0, REPLY) },
      },
    });
    if (legalMoves(fenBefore) > 3) {
      if (find.goal) return puzzle(find.goal);
      const answer = playLine(played.fen, error.answer, 8);
      const lost = gainOf(answer, other(played.color)).kept - took;
      if ((lost >= WORTH || error.allowsMate) && !find.isLoose) {
        const danger = await dangerAt(ask, fenBefore);
        const safe = danger ? await alsoGood(ask, fenBefore, find, isSafe) : [];
        const good = new Set([...find.right, ...find.near, ...safe]);
        const near = [...good].filter((uci) => !find.right.includes(uci));
        const isClear = good.size < LINES && !near.includes(played.uci);
        if (danger && isClear) return puzzle(danger, near);
      }
      why = 'quiet';
    }
  }

  // What the learner's move took is counted below.
  const after = { before: played, lost: 0 };
  const limits = { played: null, mostRight: 2, leastWin: 35 };
  const punish = await questionAt(ask, played.fen, after, limits);
  if ('no' in punish) return { no: `${why} / ${punish.no}` };
  const { goal, kept, at } = punish;
  const isWorth = goal?.kind === 'mate' || (kept - took >= WORTH && at <= 2);
  if (!goal || !isWorth || legalMoves(played.fen) <= 3) return { no: `${why} / quiet` };
  return {
    puzzle: {
      ...{ id: epdOf(played.fen), ask: 'punish', fen: fenBefore, goal },
      ...{ moves: [played.uci, ...punish.moves], rest: punish.rest },
      ...{ right: punish.right, near: punish.near },
      ...{ played: error.next, reply: error.afterNext.slice(0, REPLY) },
    },
  };
}
