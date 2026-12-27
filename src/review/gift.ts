// What a brilliant move gives up and what comes of it, read from the engine's line.
import { PIECE_VALUE } from '@/chess';
import type { MoveResult, PieceSymbol } from '@/chess';
import { bestLine, exchangeGain, givenUp, untilQuiet } from './lines';
import type { Gift, PositionEval } from './types';

/** What a sacrifice gives up at least, in pawns. */
const SACRIFICE = 2;

/** So many moves behind the sacrifice are looked at, and so many of its checks are told. */
const SEEN_PLIES = 12;
const TOLD_CHECKS = 3;

/**
 * The piece that a move gives up; null when it is no sacrifice. The opponent can win at least
 * two points on the square it goes to, or does win them within two plies of the engine's line.
 * What the move itself has taken is subtracted, so a trade is not a sacrifice.
 */
export function sacrificed(move: MoveResult, after: PositionEval): PieceSymbol | null {
  if (givenUp([move], move.color) + exchangeGain(move.fen, move.to) >= SACRIFICE) {
    return move.promotion ?? move.piece;
  }
  // One ply is not enough: the mover may take back with the second.
  const line = bestLine(after, 2);
  const isGiven = line.length === 2 && givenUp([move, ...line], move.color) >= SACRIFICE;
  return isGiven ? (line[0].captured ?? null) : null;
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
    if (!dearest || worth > PIECE_VALUE[dearest.captured!]) dearest = move;
    if (lostAt(at + 1) <= 0) break;
  }
  if (!dearest?.captured || dearest.captured === 'p') return null;
  return { kind: 'winsBack', san: dearest.san, piece: dearest.captured, isMore: atTheEnd < 0 };
}

export function giftOf(move: MoveResult, after: PositionEval, mateIn: number | null): Gift | null {
  const gives = sacrificed(move, after);
  if (!gives) return null;
  const line = [move, ...bestLine(after, SEEN_PLIES)];
  const mine = line.filter((each, at) => at > 0 && each.color === move.color);
  const gainOf = (): Gift['gain'] => {
    if (mateIn !== null && mateIn > 0) return { kind: 'mate', n: mateIn };
    const back = wonBack(line, move.color);
    if (back) return back;
    const promotion = mine.find(({ promotion }) => promotion);
    if (promotion) return { kind: 'promotes', san: promotion.san };
    const checks = mine.slice(0, TOLD_CHECKS).filter(({ isCheck }) => isCheck);
    if (checks.length >= 2) return { kind: 'checks', sans: checks.map(({ san }) => san) };
    return { kind: 'keeps' };
  };
  return { gives, got: move.captured ?? null, gain: gainOf() };
}
