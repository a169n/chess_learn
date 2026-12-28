// What the computer can do with its next move that the learner may have overlooked: a piece that
// can be taken, a mate, a pawn that queens, a fork, and the stalemate that gives a won game away.
// Tai asks about nothing else during a game ("Are you sure?", src/features/play/useSure.ts):
// whatever takes a longer line to see is for the review.
//
// It is read from the engine's lines before and after the move, as the facts of the review are,
// and counted once more on the square itself: the learner has to be able to see it on the board.
import {
  PIECE_VALUE,
  applyMove,
  attackers,
  legalDests,
  materialBalance,
  positionStatus,
} from '@/chess';
import type { Color, MoveResult, PieceSymbol, Square } from '@/chess';
import type { Score } from '@/engine';
import { attacks, piecesOf, threatTo, type Standing } from './board';
import type { Danger, DangerKind, Loss } from './dangers';
import { factsOf } from './facts';
import { READ_PLIES, bestLine, exchangeGain, givenUp, untilQuiet } from './lines';
import type { Fact, PositionEval } from './types';

export interface Verdict {
  /** What the move has cost, in centipawns; null where that is not known. */
  cost: number | null;
  danger: Danger | null;
  /**
   * Of a move that is hardly worse than the best one, what may be said in its praise. `safe`:
   * nothing of the mover's is lost. `least`: a piece is, and no move would have saved it.
   */
  good: 'safe' | 'least' | null;
}

/** The least a move costs that is asked about, in centipawns. */
const COSTLY = 200;
/** What costs less than this is a good move. */
const GOOD = 60;
/** A game that stands at more than this, in centipawns, counts as this: it is won anyway. */
const MOST = 2000;
const MATE = 10_000;
/** So much more than the other side, in pawns, that a stalemate is a pity. */
const AHEAD = 3;
/** What a taken piece has to win, in pawns. */
const WORTH_ASKING = 2;
/** Only what is worth so much is spoken of: no pawn. */
const A_PIECE = 3;

/** What learners at a level of the computer are asked about. */
function rulesFor(level: number) {
  return {
    /** A mate in so many moves can be seen. */
    mateIn: level <= 2 ? 1 : level <= 5 ? 2 : 3,
    /** Beyond this the game is won anyway: nothing is asked. */
    won: level <= 2 ? 900 : level <= 5 ? 700 : 500,
    /** Beyond this it is lost. Beginners win such games back for long. */
    lost: level <= 5 ? 1200 : 500,
    forks: level >= 3,
  };
}

/** A score in centipawns from one side; a mate is more the sooner it comes. */
function centipawns(score: Score, color: Color): number {
  const sign = color === 'w' ? 1 : -1;
  if (score.type === 'cp') return sign * score.value;
  return sign * Math.sign(score.value) * (MATE - 10 * Math.abs(score.value));
}

const scoreOf = (evaluation: PositionEval | null, color: Color): number | null => {
  const score = evaluation?.lines[0]?.score;
  return score ? centipawns(score, color) : null;
};

const costOf = (was: number, is: number) => Math.min(was, MOST) - Math.max(is, -MOST);

/** The cheapest way to take the piece on a square. */
function takerOf(fen: string, square: Square, color: Color): MoveResult | null {
  const worth = ({ piece }: MoveResult) => (piece === 'k' ? Infinity : PIECE_VALUE[piece]);
  const takes = attackers(fen, square, color).flatMap(
    (from) => applyMove(fen, { from, to: square, promotion: 'q' }) ?? [],
  );
  return takes.sort((a, b) => worth(a) - worth(b))[0] ?? null;
}

/** Whether the side to move can take something on this square. */
const canTakeOn = (fen: string, square: Square) =>
  [...legalDests(fen).values()].some((squares) => squares.includes(square));

function lossOf(move: MoveResult, take: MoveResult): Loss {
  // (What a pawn has just become was not given for what it took.)
  if (take.to === move.to && move.captured && !move.promotion) return 'little';
  if (!canTakeOn(take.fen, take.to)) return 'free';
  const isCheaper = take.piece !== 'k' && PIECE_VALUE[take.piece] < PIECE_VALUE[take.captured!];
  return isCheaper ? 'cheaper' : 'outnumbered';
}

/** The learner had won, and the computer has no move left. The rules say so; no engine is asked. */
export function stalemateBy(move: MoveResult, before: PositionEval | null): Danger | null {
  if (!positionStatus(move.fen).isStalemate) return null;
  const ahead = (move.color === 'w' ? 1 : -1) * materialBalance(move.fen);
  // With a mate over the own king it may be the way out.
  const was = scoreOf(before, move.color);
  if (ahead < AHEAD || (was !== null && was < 100 * AHEAD)) return null;
  return danger('stalemate', { piece: 'k' });
}

/**
 * The pieces of the mover that can be taken at once, where counting on the square loses two pawns
 * or more. What the move itself has taken there is paid for already.
 */
function hanging(move: MoveResult): (Standing & { worth: number })[] {
  return piecesOf(move.fen)
    .filter(
      ({ color, type }) => color === move.color && type !== 'k' && PIECE_VALUE[type] >= A_PIECE,
    )
    .map((piece) => {
      const paid = piece.square === move.to && move.captured ? PIECE_VALUE[move.captured] : 0;
      return { ...piece, worth: threatTo(move.fen, piece.square) - paid };
    })
    .filter(({ worth }) => worth >= WORTH_ASKING);
}

/**
 * What the mover has lost, in pawns, when these moves and the next `plies` of the engine's line
 * behind them are played. What the mover could have taken anyway, before the move, does not pay
 * for it.
 */
function lostIn(before: string, moves: MoveResult[], then: PositionEval, plies: number): number {
  const { color } = moves[0];
  const line = untilQuiet(bestLine(then, READ_PLIES), plies);
  const wasThere = line.filter(
    (move) => move.color === color && move.captured && exchangeGain(before, move.to) >= 1,
  );
  return givenUp([...moves, ...line.filter((move) => !wasThere.includes(move))], color);
}

/** What may be said of a move that is hardly worse than the best one. */
function praiseFor(move: MoveResult, before: PositionEval, after: PositionEval): Verdict['good'] {
  const is = scoreOf(after, move.color);
  const [reply, , second] = bestLine(after, READ_PLIES);
  if (is === null || is < -MATE / 2 || reply?.promotion || second?.promotion) return null;
  const hangs = hanging(move);
  if (hangs.length === 0) return factsOf(move, before, after).some(isLoss) ? null : 'safe';
  // It is lost where the engine takes it and nothing comes back at once. Otherwise nothing is said.
  const isLost =
    hangs.some(({ square }) => square === reply?.to) &&
    lostIn(before.fen, [move], after, 2) >= WORTH_ASKING;
  return isLost ? 'least' : null;
}

/** The other piece that a fork attacks beside the one that is taken; null where it gives check. */
function forkedWith(reply: MoveResult, taken: Square): PieceSymbol | null {
  if (reply.isCheck) return null;
  const [other] = piecesOf(reply.fen)
    .filter(
      ({ square, type, color }) =>
        color !== reply.color &&
        square !== taken &&
        PIECE_VALUE[type] >= A_PIECE &&
        attacks(reply.fen, reply.to, square) &&
        threatTo(reply.fen, square) >= 1,
    )
    .sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type]);
  return other?.type ?? null;
}

function danger(kind: DangerKind, rest: Partial<Danger>): Danger {
  return {
    kind,
    piece: 'k',
    square: null,
    moves: [],
    by: null,
    isCheck: false,
    mateIn: 0,
    isMoved: false,
    loss: null,
    took: null,
    other: null,
    ...rest,
  };
}

type Lost = Extract<
  Fact,
  { kind: 'hangs-piece' | 'loses-material' | 'loses-next' | 'loses-later' }
>;
const isLoss = (fact: Fact): fact is Lost =>
  ['hangs-piece', 'loses-material', 'loses-next', 'loses-later'].includes(fact.kind);

/**
 * What is wrong with a move of the learner against the computer of a level. `before` and `after`
 * are the engine's view of the two positions; `look` asks it about one more, which is needed
 * where the engine would do something else first than take the piece that hangs.
 */
export async function judge(
  move: MoveResult,
  before: PositionEval,
  after: PositionEval,
  level: number,
  look: (fen: string) => Promise<PositionEval>,
): Promise<Verdict> {
  const rules = rulesFor(level);
  const was = scoreOf(before, move.color);
  const is = scoreOf(after, move.color);
  if (was === null || is === null) return { cost: null, danger: null, good: null };
  const cost = costOf(was, is);
  const good = cost < GOOD ? praiseFor(move, before, after) : null;
  const nothing: Verdict = { cost, danger: null, good };
  const ask = (danger: Danger): Verdict => ({ ...nothing, danger });
  if (cost < COSTLY || was <= -rules.lost || is >= rules.won) return nothing;

  const line = bestLine(after, READ_PLIES);
  const [reply, , second] = line;
  if (!reply) return nothing;
  const facts = factsOf(move, before, after);
  const first = { by: reply.piece, isCheck: reply.isCheck };

  const mate = facts.find((fact) => fact.kind === 'allows-mate');
  if (mate) {
    if (mate.n > rules.mateIn) return nothing;
    return ask(danger('mate', { ...first, moves: [reply.uci], mateIn: mate.n }));
  }

  const passes = facts.some((fact) => fact.kind === 'lets-through');
  const promotes = [reply, passes ? second : undefined].find((each) => each?.promotion);
  const isTaken = promotes && canTakeOn(promotes.fen, promotes.to);
  // A pawn that takes a piece on its last rank and is taken there has won that piece, and no queen.
  if (promotes?.captured && isTaken) return ask(taken(promotes));
  if (promotes && (promotes.promotion === 'q' || !isTaken)) {
    const moves = [promotes.uci];
    return ask(danger('queening', { ...first, piece: 'p', square: promotes.from, moves }));
  }

  // The engine says that material is lost. Where it says that something else was wrong, a piece
  // is asked about only when the line behind its capture proves that it is lost (`winsAsWell`).
  const lost = facts.find(isLoss);

  const [hangs] = hanging(move)
    // First what the engine takes at once, then what it takes next, then the dearest.
    .sort(
      (a, b) =>
        Number(b.square === reply.to) - Number(a.square === reply.to) ||
        Number(b.square === second?.to) - Number(a.square === second?.to) ||
        b.worth - a.worth,
    );
  if (hangs) {
    const { square } = hangs;
    const isReply = square === reply.to;
    const now = second?.to === square ? applyMove(move.fen, second.uci) : null;
    const take = isReply ? reply : (now ?? takerOf(move.fen, square, reply.color));
    if (take && ((isReply && (lost || passes)) || (await winsAsWell(take))))
      return ask(taken(take));
    if (lost?.kind !== 'loses-next') return nothing;
  }

  if (rules.forks && lost?.kind === 'loses-next' && lost.isFork && second) {
    const moves = [reply.uci, second.uci];
    const { piece } = lost;
    const other = forkedWith(reply, second.to);
    return ask(danger('fork', { ...first, piece, square: second.to, moves, other }));
  }
  return nothing;

  function taken(take: MoveResult): Danger {
    const loss = lossOf(move, take);
    return danger('piece', {
      by: take.piece,
      isCheck: take.isCheck,
      piece: take.captured!,
      square: take.to,
      moves: [take.uci],
      isMoved: take.to === move.to,
      loss,
      took: loss === 'little' ? move.captured! : null,
    });
  }

  /** It is not what the engine would do first: whether taking the piece at once wins too. */
  async function winsAsWell(take: MoveResult): Promise<boolean> {
    const { isStalemate, isCheckmate } = positionStatus(take.fen);
    if (isStalemate) return false;
    if (isCheckmate) return true;
    const seen = await look(take.fen);
    const then = scoreOf(seen, move.color);
    if (then === null || costOf(was!, then) < COSTLY || then >= rules.won) return false;
    if (lost) return true;
    // Nor is it paid for: neither at once nor with the move after that.
    return [1, 3].every((plies) => lostIn(before.fen, [move, take], seen, plies) >= 1);
  }
}
