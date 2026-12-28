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
import type { Color, MoveResult, Square } from '@/chess';
import type { Score } from '@/engine';
import { piecesOf, threatTo } from './board';
import type { Danger, DangerKind, Loss } from './dangers';
import { factsOf } from './facts';
import { READ_PLIES, bestLine } from './lines';
import type { Fact, PositionEval } from './types';

export interface Verdict {
  /** What the move has cost, in centipawns; null where that is not known. */
  cost: number | null;
  danger: Danger | null;
}

/** The least a move costs that is asked about, in centipawns. */
const COSTLY = 200;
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
    /** Beyond this the game is decided, one way or the other: nothing is asked. */
    decided: level <= 2 ? 900 : level <= 5 ? 700 : 500,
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
  if (was === null || is === null) return { cost: null, danger: null };
  const cost = costOf(was, is);
  const nothing: Verdict = { cost, danger: null };
  if (cost < COSTLY || was <= -rules.decided || is >= rules.decided) return nothing;

  const line = bestLine(after, READ_PLIES);
  const [reply, , second] = line;
  if (!reply) return nothing;
  const facts = factsOf(move, before, after);
  const first = { by: reply.piece, isCheck: reply.isCheck };

  const mate = facts.find((fact) => fact.kind === 'allows-mate');
  if (mate) {
    if (mate.n > rules.mateIn) return nothing;
    return { cost, danger: danger('mate', { ...first, moves: [reply.uci], mateIn: mate.n }) };
  }

  const passes = facts.some((fact) => fact.kind === 'lets-through');
  const queens = [reply, passes ? second : undefined].find((each) => each?.promotion === 'q');
  if (queens) {
    const moves = [queens.uci];
    return {
      cost,
      danger: danger('queening', { ...first, piece: 'p', square: queens.from, moves }),
    };
  }

  // The engine says that material is lost.
  const lost = facts.find(isLoss);
  if (!lost) return nothing;

  // A piece that can be taken at once, and counting on its square loses two pawns or more. What
  // the move itself has taken there is paid for already.
  const [hangs] = piecesOf(move.fen)
    .filter(
      ({ color, type }) => color === move.color && type !== 'k' && PIECE_VALUE[type] >= A_PIECE,
    )
    .map((piece) => {
      const paid = piece.square === move.to && move.captured ? PIECE_VALUE[move.captured] : 0;
      return { ...piece, worth: threatTo(move.fen, piece.square) - paid };
    })
    .filter(({ worth }) => worth >= WORTH_ASKING)
    // First what the engine takes at once, then what it takes next, then the dearest.
    .sort(
      (a, b) =>
        Number(b.square === reply.to) - Number(a.square === reply.to) ||
        Number(b.square === second?.to) - Number(a.square === second?.to) ||
        b.worth - a.worth,
    );
  if (hangs) {
    const { square, type } = hangs;
    const isReply = square === reply.to;
    const now = second?.to === square ? applyMove(move.fen, second.uci) : null;
    const take = isReply ? reply : (now ?? takerOf(move.fen, square, reply.color));
    if (take && (isReply || (await winsAsWell(take)))) {
      const loss = lossOf(move, take);
      return {
        cost,
        danger: danger('piece', {
          by: take.piece,
          isCheck: take.isCheck,
          piece: type,
          square,
          moves: [take.uci],
          isMoved: square === move.to,
          loss,
          took: loss === 'little' ? move.captured! : null,
        }),
      };
    }
    if (lost.kind !== 'loses-next') return nothing;
  }

  if (rules.forks && lost.kind === 'loses-next' && lost.isFork && second) {
    const moves = [reply.uci, second.uci];
    const { piece } = lost;
    return { cost, danger: danger('fork', { ...first, piece, square: second.to, moves }) };
  }
  return nothing;

  /** It is not what the engine would do first: whether taking the piece at once wins too. */
  async function winsAsWell(take: MoveResult): Promise<boolean> {
    const { isStalemate, isCheckmate } = positionStatus(take.fen);
    if (isStalemate) return false;
    if (isCheckmate) return true;
    const then = scoreOf(await look(take.fen), move.color);
    return then !== null && costOf(was!, then) >= COSTLY && then < rules.decided;
  }
}
