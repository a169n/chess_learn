import type { Color, Label } from '@/chess';

/**
 * Strings of the board kit: the board, its pieces and the promotion picker, the player
 * bars, the buttons that step through a game, the move list, the evaluation bar, the
 * engine's lines and the labels of reviewed moves.
 */
export const board = {
  /** The name of the board for screen readers. */
  name: 'Chessboard',
  /** The pieces as a screen reader names them. The keys are the colour and the piece letter. */
  pieces: {
    wK: 'White king',
    wQ: 'White queen',
    wR: 'White rook',
    wB: 'White bishop',
    wN: 'White knight',
    wP: 'White pawn',
    bK: 'Black king',
    bQ: 'Black queen',
    bR: 'Black rook',
    bB: 'Black bishop',
    bN: 'Black knight',
    bP: 'Black pawn',
  },
  /** A piece with the square it stands on, for screen readers: 'White knight, g1'. */
  pieceOn: (piece: string, square: string) => `${piece}, ${square}`,
  /**
   * What a screen reader says about moving a piece with the keyboard. `piece` is a piece
   * with its square, as `pieceOn` writes it; while a piece is carried the board also says
   * the square it is over ('e4'), or the piece that stands there ('Black pawn, d5').
   */
  carry: {
    /** How it is done: read out after the name of a piece that can be moved. */
    instructions:
      'Press Space to pick the piece up. The arrow keys carry it one square at a time. Space puts it down, Escape puts it back.',
    pickedUp: (piece: string) => `Picked up: ${piece}.`,
    /** The piece is on the square it came from again, and nothing was played. */
    putBack: (square: string) => `Put back on ${square}.`,
    /** It was put down where it cannot go. */
    notAllowed: (square: string) => `It cannot go there. Put back on ${square}.`,
  },
  /** A move that the page makes, for screen readers: 'Black knight from b8 to c6, check.' */
  spoken: {
    moves: (piece: string, from: string, to: string, takes: boolean) =>
      `${piece} from ${from} ${takes ? 'takes on' : 'to'} ${to}`,
    castles: {
      short: (color: Color) => `${color === 'w' ? 'White' : 'Black'} castles kingside`,
      long: (color: Color) => `${color === 'w' ? 'White' : 'Black'} castles queenside`,
    },
    becomes: (piece: string) => `becomes a ${piece}`,
    check: 'check',
    mate: 'checkmate',
  },
  /** The picker that asks what a pawn becomes on the last rank. */
  promotion: {
    title: 'Promote to',
    q: 'Queen',
    r: 'Rook',
    b: 'Bishop',
    n: 'Knight',
    cancel: 'Cancel',
  },
  /** The bar with a player's name above or below the board. */
  player: {
    /** The colour a player has: the name of the colour chip, for screen readers. */
    white: 'White',
    black: 'Black',
    /** Said after the name of the player whose move it is, for screen readers. */
    toMove: 'to move',
    /** What '+3' beside a name means, for screen readers. */
    advantage: (points: number) => `Material advantage: ${points}`,
  },
  /** The buttons that step through the moves of a game. */
  nav: {
    name: 'Game navigation',
    first: 'To the start',
    prev: 'Previous move',
    next: 'Next move',
    last: 'To the end',
    flip: 'Flip board',
  },
  /** The list of the moves of a game. */
  moves: {
    name: 'Moves',
    /** A move as a screen reader says it: 'Move 2, White: Nf3'. */
    move: (number: number, color: Color, san: string) =>
      `Move ${number}, ${color === 'w' ? 'White' : 'Black'}: ${san}`,
  },
  /** The name of the evaluation bar, for screen readers. */
  evaluation: 'Evaluation',
  /** What the engine is doing, and its lines. */
  engine: {
    name: 'Engine lines',
    off: 'The engine is off',
    loading: 'Loading the engine…',
    depth: (depth: number) => `Depth ${depth}`,
    failed: 'The engine stopped working. Switch it off and on again.',
    gameOver: 'The game is over here: there is nothing to analyse.',
  },
  /** The marks at the kings when the game is over, for screen readers. */
  ending: {
    wins: { w: 'White wins', b: 'Black wins' },
    loses: {
      checkmate: { w: 'White is checkmated', b: 'Black is checkmated' },
      resigned: { w: 'White resigned', b: 'Black resigned' },
      time: { w: 'White ran out of time', b: 'Black ran out of time' },
      other: { w: 'White lost', b: 'Black lost' },
    },
    draw: 'Draw',
    stalemate: 'Stalemate: a draw',
  },
  /** The labels a reviewed move can get. */
  labels: {
    superb: 'Superb',
    strong: 'Strong',
    best: 'Best',
    excellent: 'Excellent',
    good: 'Good',
    theory: 'Theory',
    forced: 'Forced',
    inaccuracy: 'Inaccuracy',
    mistake: 'Mistake',
    blunder: 'Blunder',
    missed: 'Missed chance',
  } satisfies Record<Label, string>,
};
