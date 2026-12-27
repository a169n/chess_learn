import type { Color, PieceSymbol, Square } from '@/chess';
import type { Deed } from '@/review/types';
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

/** What was won or lost: a piece, or no piece's worth exactly. */
const theGain = (piece: PieceSymbol | null) => (piece ? thePiece(piece) : 'material');

/** A pawn that is taken may be won back one day; a piece that is taken is won. */
const winsIt = (piece: PieceSymbol) => (piece === 'p' ? 'takes it' : 'wins it');

const the = ({ piece, square }: { piece: PieceSymbol; square: Square }) =>
  `the ${PIECE[piece]} on ${square}`;

/** What the better move does, to go on with after «it»: `develops a piece`. */
function deed(done: Deed): string {
  switch (done.kind) {
    case 'castles':
      return 'castles';
    case 'other-taker':
      return 'takes in another way';
    case 'other-promotion':
      return `makes ${done.piece === 'q' ? 'a queen' : `a ${PIECE[done.piece]}`} of the pawn`;
    case 'saves':
      return done.how === 'moves'
        ? `takes the ${PIECE[done.piece]} out of danger`
        : `${done.how === 'defends' ? 'defends' : 'saves'} ${the(done)}`;
    case 'takes':
      return `takes ${the(done)}`;
    case 'takes-back':
      return `takes back on ${done.square}`;
    case 'trades':
      return done.own === done.piece
        ? `trades ${PIECE[done.own]}s`
        : `trades the ${PIECE[done.own]} for the ${PIECE[done.piece]}`;
    case 'attacks':
      return `attacks ${done.targets.map(the).join(' and ')}${done.targets.length > 1 ? ' at once' : ''}`;
    case 'pins':
      return `pins ${the(done)} to the king`;
    case 'answers-check':
      return done.how === 'king' ? 'moves the king out of check' : 'covers the king from the check';
    case 'develops':
      return 'develops a piece';
    case 'centre':
      return 'puts a pawn in the centre';
    case 'controls':
      return `takes control of ${done.square} with a pawn`;
    case 'opens-way':
      return `opens the way for ${the(done)}`;
    case 'pushes-passed':
      return 'pushes a passed pawn';
    case 'stops-pawn':
      return `stops the passed pawn on ${done.square}`;
    case 'nears-pawn':
      return `brings the king closer to the passed pawn on ${done.square}`;
    case 'king-to-centre':
      return 'brings the king closer to the centre';
    case 'rook-to-file':
      return done.isOpen
        ? 'puts the rook on an open file'
        : 'puts the rook on a file free of its own pawns';
    case 'checks':
      return 'gives check';
    case 'frees':
      return `gives the ${PIECE[done.piece]} more squares: ${done.to} instead of ${done.from}`;
    case 'prevents':
      return `does not allow ${done.san}`;
  }
}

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
    `After ${played} the ${PIECE[piece]} on ${square} is undefended, and ${reply} ${winsIt(piece)}.`,
  /** The piece that moved was the defender of the piece on `square`. */
  leavesPiece: (played: string, piece: PieceSymbol, square: Square, reply: string) =>
    `After ${played} nothing defends the ${PIECE[piece]} on ${square} any more, and ${reply} ${winsIt(piece)}.`,
  /** The piece on `square` could be taken with gain already before the move. */
  notSaved: (played: string, piece: PieceSymbol, square: Square, reply: string) =>
    `The ${PIECE[piece]} on ${square} was under attack, and ${played} does not save it: ${reply}.`,
  /** The same where the opponent plays another move first: the two moves are `line`. */
  notSavedNext: (played: string, piece: PieceSymbol, square: Square, [reply, then]: string[]) =>
    `The ${PIECE[piece]} on ${square} was under attack, and ${played} does not save it: ${reply}, and then ${then}.`,
  /** `color` made the move and loses the piece, or material where it is null. */
  losesMaterial: (color: Color, played: string, piece: PieceSymbol | null, reply: string) =>
    `After ${played} ${SIDE[OTHER[color]]} replies ${reply}: ${SIDE[color]} loses ${theGain(piece)}${piece === null || piece === 'p' ? '' : ' and does not get enough for it'}.`,
  /** `color` replies `reply` and takes the piece with its next move. */
  losesNext: (color: Color, played: string, reply: string, piece: PieceSymbol, then: string) =>
    `After ${played} ${SIDE[color]} replies ${reply} and then takes the ${PIECE[piece]}: ${then}.`,
  /** The same where `reply` attacks two pieces at once. */
  losesToFork: (color: Color, played: string, reply: string, piece: PieceSymbol, then: string) =>
    `After ${played} ${SIDE[color]} replies ${reply}, a fork, and then takes the ${PIECE[piece]}: ${then}.`,
  /**
   * `color` wins the piece, or material where it is null, with its move number `n`. `line` is
   * all the moves to there, or only the first where they are too many to read.
   */
  losesLater: (
    color: Color,
    played: string,
    piece: PieceSymbol | null,
    n: number,
    line: string[],
  ) => {
    const wins = `After ${played} ${SIDE[color]} wins ${theGain(piece)}`;
    if (n === 1) return `${wins}: ${line[0]}.`;
    return `${wins} in ${n} moves${line.length > 1 ? ': ' : ', starting with '}${line.join(' ')}.`;
  },
  /** The pawn on `square` becomes a queen, or a piece has to be given for it. */
  letsThrough: (played: string, square: Square) =>
    `After ${played} the pawn on ${square} can no longer be stopped without a loss.`,

  // What was wrong with a move that loses nothing at once.
  /**
   * `color` is the side that replies, in this sentence and the next ones. The piece attacked
   * stands on `square`; null: it is the one that has just moved.
   */
  losesTime: (
    color: Color,
    played: string,
    reply: string,
    piece: PieceSymbol,
    square: Square | null,
  ) =>
    `After ${played} ${SIDE[color]} gains time with ${reply}, which attacks ${square === null ? `the ${PIECE[piece]}` : the({ piece, square })}.`,
  earlyQueen: (color: Color, reply: string) =>
    `The queen came out early: ${SIDE[color]} gains time with ${reply}, which attacks it.`,
  opensKing: (color: Color, played: string, reply: string) =>
    `The move ${played} opens a line to ${SIDE[OTHER[color]]}’s own king: ${SIDE[color]} replies ${reply}.`,
  /** `color` has moved its king. */
  noCastling: (color: Color, played: string) =>
    `After ${played} ${SIDE[color]} can no longer castle.`,
  checkedOut: (color: Color, played: string, reply: string) =>
    `After ${played} ${SIDE[color]} replies ${reply}: the king moves out of check and can no longer castle.`,
  getsPinned: (color: Color, played: string, reply: string, piece: PieceSymbol, square: Square) =>
    `After ${played} ${SIDE[color]} replies ${reply}, and the ${PIECE[piece]} on ${square} is pinned to the king.`,
  samePiece: (piece: PieceSymbol) =>
    `The ${PIECE[piece]} moves again before all the knights and bishops are out.`,
  tooEarly: (piece: PieceSymbol) =>
    `It is early to move the ${PIECE[piece]}: most knights and bishops are still at home.`,
  edgePawn: 'A pawn move on the edge neither develops a piece nor takes a place in the centre.',
  edgeKnight: (square: Square, squares: number) =>
    `On the edge a knight controls few squares: only ${squares} from ${square}.`,

  // What was missed.
  /** `color` could have won the piece in two moves. */
  missedWin: (color: Color, piece: PieceSymbol, san: string, then: string) =>
    `${SIDE[color]} could have won the ${PIECE[piece]}: ${san}, and then ${then}.`,
  /** The same without the moves: the learner may want to look for them. */
  couldWin: (color: Color, piece: PieceSymbol) =>
    `${SIDE[color]} could have won the ${PIECE[piece]}.`,
  missedCapture: (color: Color, piece: PieceSymbol, san: string | null) =>
    `${SIDE[color]} missed a chance to take ${thePiece(piece)}${san === null ? '.' : piece === 'p' ? `: ${san}.` : `: ${san} was winning material.`}`,
  /** `color` could have won it with its move number `n`; null: no move is named. */
  missedLater: (color: Color, piece: PieceSymbol | null, n: number, san: string | null) => {
    const won = `${SIDE[color]} could have won ${theGain(piece)}`;
    if (n === 1) return san === null ? `${won}.` : `${won}: ${san}.`;
    return `${won} in ${n} moves${san === null ? '.' : `, starting with ${san}.`}`;
  },
  missedPromotion: (square: Square, san: string | null) =>
    `The pawn on ${square} could have become a queen${san === null ? '.' : `: the first move was ${san}.`}`,

  // The better move. Where the learner may look for it, it is not named (`san` is null).
  wasBetter: 'There was a better move: try to find it.',
  betterMove: (san: string) => `The better move was ${san}.`,
  /** What it does and the played move does not: one or two deeds. */
  betterDoes: (san: string | null, deeds: Deed[]) =>
    `${san === null ? 'There was a better move' : `The better move was ${san}`}: it ${deeds.map(deed).join(' and ')}.`,
  betterToCastle: (san: string | null) =>
    `It was better to castle${san === null ? '' : `: ${san}`}.`,
  /**
   * The played move took on the same square, with another piece, perhaps of the same kind.
   * The hint names no piece: it may be a pawn, which is not called one.
   */
  betterToTakeWith: (piece: PieceSymbol, isOtherKind: boolean, san: string | null) =>
    san === null
      ? 'It was better to take in another way.'
      : `It was better to take with ${isOtherKind ? 'the' : 'the other'} ${PIECE[piece]}: ${san}.`,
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
