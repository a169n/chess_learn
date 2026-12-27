import type { Color, PieceSymbol, Square } from '@/chess';
import { plural } from '../plural';

const SIDE: Record<Color, string> = { w: 'White', b: 'Black' };

const PIECE: Record<PieceSymbol, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};

const percent = (value: number) => `${Math.round(value)}%`;

/** `White’s winning chances fell from 62% to 48%.` */
const chances = (color: Color, from: number, to: number) =>
  `${SIDE[color]}’s winning chances fell from ${percent(from)} to ${percent(to)}.`;

/**
 * What the game review says about a move: whole sentences, put together in `src/review/explain.ts`.
 * `color` is always the side the sentence speaks of. Moves come as text, written in the
 * reader's notation. Chances of winning are 0 to 100.
 */
export const explain = {
  // How the game ended.
  checkmate: 'Checkmate: the game is over.',
  /** `color` is the side that has no moves. */
  stalemate: (color: Color) =>
    `This is stalemate: ${SIDE[color]} has no legal move, and the game is a draw.`,
  deadDraw: 'This move changes nothing: neither side has enough pieces left to give checkmate.',

  // Moves that lost nothing worth naming.
  theory: 'A known opening move.',
  forced: 'This was the only legal move.',
  superb: (color: Color) =>
    `The sacrifice works: ${SIDE[color]} offers material and keeps the winning chances.`,
  strong: 'The best move, and every other move is clearly worse.',
  best: 'The best move in this position.',
  asGoodAsBest: (san: string) => `As good as the engine’s first choice, ${san}.`,
  /** Another move than the engine's first choice, but the checkmate is still forced. */
  stillMates: (san: string) =>
    `This move leads to checkmate too. The engine’s first choice was ${san}.`,
  /** Another move than the engine's first choice, in a position that is lost by force. */
  matedAnyway: (san: string) =>
    `Checkmate can no longer be avoided. The engine’s first choice was ${san}.`,
  excellent: (san: string) => `Almost as good as the best move, ${san}.`,
  good: 'A good move.',
  slightlyBetter: (color: Color, san: string, from: number, to: number) =>
    `Slightly better was ${san}: ${chances(color, from, to)}`,

  // What was wrong with a move.
  /** `color` is the side that can now give checkmate. */
  allowsMate: (color: Color, n: number) =>
    `${SIDE[color]} can now give checkmate in ${n} ${plural('en', n, { one: 'move', other: 'moves' })}.`,
  /** `color` is the side that had the checkmate. */
  missedMate: (color: Color, n: number, san: string) =>
    n === 1
      ? `${SIDE[color]} had checkmate in 1 move: ${san}.`
      : `${SIDE[color]} had checkmate in ${n} moves, starting with ${san}.`,
  hangsPiece: (piece: PieceSymbol, square: Square, san: string) =>
    `This leaves the ${PIECE[piece]} on ${square} undefended, and ${san} wins it.`,
  losesMaterial: (color: Color, piece: PieceSymbol, san: string) =>
    `After ${san} ${SIDE[color]} loses the ${PIECE[piece]} and does not get enough for it.`,
  missedCapture: (color: Color, piece: PieceSymbol, san: string) =>
    `${SIDE[color]} missed a chance to take the ${PIECE[piece]}: ${san} was winning material.`,
  betterMove: (san: string) => `The better move was ${san}.`,
  betterMoveBy: (color: Color, san: string, from: number, to: number) =>
    `The better move was ${san}: ${chances(color, from, to)}`,
  chances,

  // What came of a move tried in place of one from the game ("Try again").
  tryBest: (san: string) => `${san} is the engine’s first choice in this position.`,
  tryAsGood: (san: string, best: string) => `${san} is as good as the best move, ${best}.`,
  /** `after` is what the tried move leaves, `best` what the best move leaves. */
  tryGood: (color: Color, san: string, after: number, bestSan: string, best: number) =>
    `After ${san} ${SIDE[color]}’s winning chances are ${percent(after)}. The best move, ${bestSan}, gives ${percent(best)}.`,
  tryWorse: (color: Color, san: string, from: number, to: number) =>
    `After ${san} ${SIDE[color]}’s winning chances would fall from ${percent(from)} to ${percent(to)}.`,
};
