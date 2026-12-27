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

/** There are many pawns, and seldom more than one piece that can be meant. */
const thePiece = (piece: PieceSymbol) => `${piece === 'p' ? 'a' : 'the'} ${PIECE[piece]}`;

const percent = (value: number) => `${Math.round(value)}%`;

/** `White’s winning chances fell from 62% to 48%.` */
const chances = (color: Color, from: number, to: number) =>
  `${SIDE[color]}’s winning chances fell from ${percent(from)} to ${percent(to)}.`;

const OTHER: Record<Color, Color> = { w: 'b', b: 'w' };

const mateIn = (n: number) =>
  `checkmate in ${n} ${plural('en', n, { one: 'move', other: 'moves' })}`;

/** `checkmate in 1 move: Qxf7#`, `checkmate in 3 moves, starting with Qg7+`; null: no move is named. */
const mateWith = (n: number, san: string | null) =>
  san === null
    ? mateIn(n)
    : n === 1
      ? `${mateIn(n)}: ${san}`
      : `${mateIn(n)}, starting with ${san}`;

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
    `The sacrifice works: ${SIDE[color]} gives up material and still keeps the better chances.`,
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
  goodThough: (color: Color, from: number, to: number) =>
    `A good move, though ${chances(color, from, to)}`,
  slightlyBetter: (san: string) => `Slightly better was ${san}.`,
  /** `color` made the move, in a position that was lost, and can now be checkmated. */
  lostAndAllowsMate: (color: Color, n: number) =>
    `${SIDE[color]} was already losing, and now ${SIDE[OTHER[color]]} can give ${mateIn(n)}.`,
  /** `color` made the move and let a checkmate go, but not the win. */
  wonButMissedMate: (color: Color, n: number, san: string) =>
    `${SIDE[color]} is still winning, but there was ${mateWith(n, san)}.`,

  // What was wrong with a move.
  /** `color` is the side that can now give checkmate. */
  allowsMate: (color: Color, n: number) => `${SIDE[color]} can now give ${mateIn(n)}.`,
  /** `color` is the side that had the checkmate. */
  missedMate: (color: Color, n: number, san: string | null) =>
    `${SIDE[color]} had ${mateWith(n, san)}.`,
  /** `played` is the move that is explained, `reply` the one that takes the piece. */
  hangsPiece: (played: string, piece: PieceSymbol, square: Square, reply: string) =>
    `After ${played} the ${PIECE[piece]} on ${square} is undefended, and ${reply} wins it.`,
  /** `color` made the move and loses the piece. */
  losesMaterial: (color: Color, played: string, piece: PieceSymbol, reply: string) =>
    `After ${played} ${SIDE[OTHER[color]]} replies ${reply}: ${SIDE[color]} loses ${thePiece(piece)} and does not get enough for it.`,
  /** `color` replies `reply` and takes the piece with its next move. */
  losesNext: (color: Color, played: string, reply: string, piece: PieceSymbol, then: string) =>
    `After ${played} ${SIDE[color]} replies ${reply} and then takes the ${PIECE[piece]}: ${then}.`,
  /** `color` could have won the piece in two moves. */
  missedWin: (color: Color, piece: PieceSymbol, san: string, then: string) =>
    `${SIDE[color]} could have won the ${PIECE[piece]}: ${san}, and then ${then}.`,
  /** The same without the moves: the learner may want to look for them. */
  couldWin: (color: Color, piece: PieceSymbol) =>
    `${SIDE[color]} could have won the ${PIECE[piece]}.`,
  missedCapture: (color: Color, piece: PieceSymbol, san: string | null) =>
    `${SIDE[color]} missed a chance to take ${thePiece(piece)}${san === null ? '.' : `: ${san} was winning material.`}`,
  /** Said in place of the better move where the learner may look for it. */
  wasBetter: 'There was a better move: try to find it.',
  betterMove: (san: string) => `The better move was ${san}.`,
  /** The played move took on the same square, with another piece. */
  betterToTakeWith: (piece: PieceSymbol, san: string) =>
    `It was better to take with the ${PIECE[piece]}: ${san}.`,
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
