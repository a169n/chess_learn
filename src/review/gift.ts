// What a brilliant move gives up and what comes of it, read from the engine's line.
import { PIECE_VALUE, legalDests, pieceAt, positionStatus } from '@/chess';
import type { MoveResult, PieceSymbol } from '@/chess';
import { canSave, threatTo } from './board';
import { mateFor } from './facts';
import { bestLine, exchangeGain, givenUp, untilQuiet } from './lines';
import type { Gift, MateOffer, PositionEval } from './types';

/** What a sacrifice gives up at least, in pawns. */
const SACRIFICE = 2;

/** So many moves behind the sacrifice are looked at, and so many of its checks are told. */
const SEEN_PLIES = 12;
const TOLD_CHECKS = 3;

export interface Offer {
  piece: PieceSymbol;
  /** The opponent's best answer takes it. */
  isTaken: boolean;
  /** Whoever takes it is checkmated in so many moves. */
  mateBehind: number | null;
}

/**
 * The moves of a line that hang together: captures, checks and the answers to them. Only behind
 * them can be seen whether a piece was given or only traded with a check in between.
 */
function untilCalm(line: MoveResult[]): MoveResult[] {
  let end = 1;
  while (end < line.length && (line[end - 1].isCheck || line[end].isCheck || line[end].isCapture)) {
    end += 1;
  }
  return line.slice(0, end);
}

/** Whether a piece could not be kept before the move: then giving it up is no choice. */
const wasLost = (fen: string, square: string) =>
  threatTo(fen, square) >= SACRIFICE && !canSave(fen, square);

/** Whether the captures behind an offer bring back as much as was given: then it is a trade. */
function isPaidBack(move: MoveResult, line: MoveResult[], piece: PieceSymbol): boolean {
  const calm = untilCalm(line);
  const lost = givenUp([move, ...calm], move.color);
  if (lost >= SACRIFICE) return false;
  // A rook that costs the opponent the queen was given all the same.
  const isAhead = lost < 0;
  return !(
    isAhead &&
    calm.some(
      ({ color, captured }) =>
        color === move.color && captured && PIECE_VALUE[captured] > PIECE_VALUE[piece],
    )
  );
}

/**
 * The piece that a move offers; null when it is no sacrifice. In the engine's line the
 * opponent takes it, or could take it where it now stands, and wins at least two points. What
 * the move itself has taken is subtracted, and what comes back at once, checks in between or
 * not, makes it a trade. A piece that was lost already is not given, nor is one that is left
 * because the king is in check.
 *
 * `replied`: what the opponent played in the game, with its evaluation. Who took a piece then
 * and is checkmated for it has shown that it was offered.
 */
export function sacrificed(
  before: string,
  move: MoveResult,
  after: PositionEval,
  replied?: { move: MoveResult; after: PositionEval },
): Offer | null {
  const line = bestLine(after, SEEN_PLIES);
  const [reply] = line;
  const mateBehind = (square: string, piece: PieceSymbol) => {
    const second = after.lines[1];
    if (replied?.move.to === square && replied.move.captured === piece) {
      const mate = mateFor(move, replied.after);
      if (mate !== null && mate > 0) return mate;
    }
    if (second?.score.type !== 'mate' || second.pv[0]?.slice(2, 4) !== square) return null;
    const n = move.color === 'w' ? second.score.value : -second.score.value;
    return n > 0 ? n : null;
  };

  const taken = replied?.move;
  if (taken?.captured && PIECE_VALUE[taken.captured] >= 3 && !positionStatus(before).inCheck) {
    const isGain = exchangeGain(move.fen, taken.to) + givenUp([move], move.color) >= SACRIFICE;
    const n = mateBehind(taken.to, taken.captured);
    if (isGain && n !== null && !wasLost(before, taken.to === move.to ? move.from : taken.to)) {
      return { piece: taken.captured, isTaken: reply?.to === taken.to, mateBehind: n };
    }
  }

  if (givenUp([move], move.color) + exchangeGain(move.fen, move.to) >= SACRIFICE) {
    const piece = move.promotion ?? move.piece;
    const isTaken = reply?.isCapture === true && reply.to === move.to;
    if (isTaken && isPaidBack(move, line, piece)) return null;
    if (wasLost(before, move.from)) return null;
    return { piece, isTaken, mateBehind: isTaken ? null : mateBehind(move.to, piece) };
  }
  // One ply is not enough: the mover may take back with the second.
  if (!reply?.captured || line.length < 2 || positionStatus(before).inCheck) return null;
  if (givenUp([move, ...line.slice(0, 2)], move.color) < SACRIFICE) return null;
  const { captured: piece, to } = reply;
  if (isPaidBack(move, line, piece) || wasLost(before, to === move.to ? move.from : to))
    return null;
  return { piece, isTaken: true, mateBehind: null };
}

/** The capture with which the material that was given is back, and stays so. */
function wonBack(line: MoveResult[], color: MoveResult['color']): Gift['gain'] | null {
  const lostAt = (plies: number) => givenUp(untilQuiet(line, plies), color);
  // A piece that is taken and paid for in the same breath was given all the same.
  const given = line.findIndex((_move, at) => givenUp(line.slice(0, at + 1), color) >= SACRIFICE);
  const atTheEnd = lostAt(line.length);
  if (given === -1 || atTheEnd > 0) return null;
  let dearest: MoveResult | null = null;
  for (let at = given + 1; at < line.length; at++) {
    const move = line[at];
    if (move.color !== color || !move.captured) continue;
    const worth = PIECE_VALUE[move.captured];
    // Taken back at once by something cheaper, it has won nothing.
    const next = line[at + 1];
    const isPaid =
      next?.isCapture && next.to === move.to && PIECE_VALUE[next.captured ?? 'p'] >= worth;
    if (!isPaid && (!dearest || worth > PIECE_VALUE[dearest.captured!])) dearest = move;
    if (dearest && lostAt(at + 1) <= 0) break;
  }
  if (!dearest?.captured || dearest.captured === 'p') return null;
  return { kind: 'winsBack', san: dearest.san, piece: dearest.captured, isMore: atTheEnd < 0 };
}

export function giftOf(
  move: MoveResult,
  after: PositionEval,
  { piece, isTaken, mateBehind }: Offer,
  mateIn: number | null,
): Gift {
  const line = [move, ...bestLine(after, SEEN_PLIES)];
  const mine = line.filter((each, at) => at > 0 && each.color === move.color);
  const gainOf = (): Gift['gain'] => {
    if (mateIn !== null && mateIn > 0) return { kind: 'mate', n: mateIn };
    if (mateBehind !== null) return { kind: 'punishes', n: mateBehind };
    if (!isTaken && line[1]) return { kind: 'declined', reply: line[1].san };
    const back = wonBack(line, move.color);
    if (back) return back;
    const promotion = mine.find(({ promotion }) => promotion);
    if (promotion) return { kind: 'promotes', san: promotion.san };
    const checks = mine.slice(0, TOLD_CHECKS).filter(({ isCheck }) => isCheck);
    if (checks.length >= 2) return { kind: 'checks', sans: checks.map(({ san }) => san) };
    return { kind: 'keeps', isBehind: givenUp(untilQuiet(line, line.length), move.color) >= 1 };
  };
  return { gives: piece, got: move.captured ?? null, isTaken, gain: gainOf() };
}

/** What a move that begins a forced mate puts where it is taken. */
export function mateOfferOf(move: MoveResult, after: PositionEval): MateOffer | null {
  const [reply, then] = bestLine(after, 2);
  if (!then || !reply.isCapture || reply.to !== move.to) return null;
  if (givenUp([move], move.color) + exchangeGain(move.fen, move.to) < SACRIFICE) return null;
  const piece = pieceAt(move.fen, move.to)!.type;
  const replies = [...legalDests(move.fen).values()].flat();
  return {
    ...{ piece, reply: reply.san, then: then.san },
    isForced: replies.every((to) => to === move.to),
  };
}
