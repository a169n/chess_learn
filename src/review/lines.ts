// Playing through the engine's lines and counting what they win and lose.
import {
  PIECE_VALUE,
  applyMove,
  attackers,
  pieceAt,
  turnOf,
  type Color,
  type MoveResult,
  type Square,
} from '@/chess';
import type { PositionEval } from './types';

/** Plays the first `plies` moves of a line. It stops early where the line ends. */
export function playLine(fen: string, uciMoves: string[], plies: number): MoveResult[] {
  const line: MoveResult[] = [];
  for (const uci of uciMoves.slice(0, plies)) {
    const move = applyMove(line.at(-1)?.fen ?? fen, uci);
    if (!move) break;
    line.push(move);
  }
  return line;
}

/** The moves of a position's best line, played once however often they are asked for. */
const played = new WeakMap<PositionEval, MoveResult[]>();

/** How much of a line the reader is shown. */
export const LINE_PLIES = 6;

/** How much of a line is read: enough to see a row of captures to its end. */
export const READ_PLIES = 12;

/** The first `plies` moves, at most `READ_PLIES`, of the engine's best line at a position. */
export function bestLine(evaluation: PositionEval, plies: number): MoveResult[] {
  let line = played.get(evaluation);
  if (!line) {
    line = playLine(evaluation.fen, evaluation.lines[0]?.pv ?? [], READ_PLIES);
    played.set(evaluation, line);
  }
  return line.slice(0, plies);
}

/**
 * The first `plies` moves of a line and the captures that go on behind them. Material is
 * counted only where the captures have come to an end: in the middle of them it says nothing.
 */
export function untilQuiet(line: MoveResult[], plies: number): MoveResult[] {
  let end = Math.min(plies, line.length);
  while (end > 0 && end < line.length && line[end - 1].isCapture && line[end].isCapture) end += 1;
  return line.slice(0, end);
}

/**
 * The material `color` has lost in these moves, less what it has taken and what its own
 * promotions brought, in pawns. A promotion by the opponent is no loss of material here, and
 * so a piece that a pawn of the opponent's has just become counts as that pawn when it is taken.
 */
export function givenUp(moves: MoveResult[], color: Color): number {
  let lost = 0;
  const made = new Set<Square>();
  for (const move of moves) {
    const wasPawn = made.delete(move.to) && move.color === color;
    const taken = move.captured ? PIECE_VALUE[wasPawn ? 'p' : move.captured] : 0;
    if (move.color !== color) {
      lost += taken;
      if (made.delete(move.from) || move.promotion) made.add(move.to);
    } else {
      lost -= taken;
      if (move.promotion) lost -= PIECE_VALUE[move.promotion] - PIECE_VALUE.p;
    }
  }
  return lost;
}

/**
 * What the side to move wins, in pawns, by capturing on `square` when both sides go on
 * capturing there with their cheapest piece for as long as it pays (a static exchange).
 * Only legal captures count. 0 when capturing does not pay or is not possible.
 */
export function exchangeGain(fen: string, square: Square): number {
  const target = pieceAt(fen, square);
  const turn = turnOf(fen);
  if (!target || target.color === turn) return 0;
  const cost = (from: Square) => {
    const type = pieceAt(fen, from)?.type ?? 'k';
    return type === 'k' ? Infinity : PIECE_VALUE[type];
  };
  const byCost = attackers(fen, square, turn).sort((a, b) => cost(a) - cost(b));
  for (const from of byCost) {
    // The promotion piece is used only when a pawn captures on its last rank.
    const move = applyMove(fen, { from, to: square, promotion: 'q' });
    if (move) return Math.max(0, PIECE_VALUE[target.type] - exchangeGain(move.fen, square));
  }
  return 0;
}
