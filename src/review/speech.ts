// How the review speaks: the shape of the `explain` dictionaries (src/i18n/<lang>/explain.ts).
//
// Everything that can be said is a list of frames: several sentences that say the same thing
// and are built differently, in every language the same number of them. Which one is used is
// decided in ./voice.ts, so that a phrase does not come back before the others had their turn.
// A frame that does not fit what it is given (a sentence for pieces, and it is a pawn) returns
// null. A single `explain` takes the first frame that fits.
import type { Color, PieceSymbol, Square } from '@/chess';
import type { Deed, Fact } from './types';

/** Who is spoken of: a side by its colour, or the learner and the one they play against. */
export type Who = Color | 'you' | 'opponent';

/** What every sentence about a move may need. Moves are written in the reader's notation. */
export interface Speaker {
  /** Who made the move, and who answers it. */
  me: Who;
  foe: Who;
  /** The colour of `me`. */
  color: Color;
  /** The move, the piece that made it and where that piece stands now. */
  san: string;
  piece: PieceSymbol;
  to: Square;
  /** The move has taken something. */
  takes: boolean;
}

export type Frame<About = object> = (s: Speaker, about: About) => string | null;
export type Frames<About = object> = Frame<About>[];

/** How the game stands for a side, in words. */
export type State = 'winning' | 'better' | 'level' | 'worse' | 'lost';

/** A move that may be the answer the learner looks for: then it is null. */
interface Named {
  san: string | null;
}

type DeedOf<K extends Deed['kind']> = Extract<Deed, { kind: K }>;
export type EdgeKnight = Extract<Fact, { kind: 'edge-knight' }>;

/** What a sacrifice gives: the piece, and what the move itself has taken for it. */
export interface Given {
  gives: PieceSymbol;
  got: PieceSymbol | null;
}

/** A rule to remember. */
export type TipId =
  | 'hanging'
  | 'guard'
  | 'attacked'
  | 'count'
  | 'fork'
  | 'two-steps'
  | 'captures'
  | 'their-checks'
  | 'your-checks'
  | 'tempo'
  | 'early-queen'
  | 'develop'
  | 'king-safety'
  | 'pin'
  | 'centre'
  | 'passed-pawn'
  | 'stalemate'
  | 'king-endgame'
  | 'rook-file';

/** The kinds of errors that the end of a review tells apart. */
export type ErrorGroup =
  | 'left'
  | 'missed'
  | 'mate-allowed'
  | 'mate-missed'
  | 'blow'
  | 'opening'
  | 'king'
  | 'pawns'
  | 'other';

export interface Explain {
  // How the game ended.
  checkmate: Frames;
  stalemate: Frames;
  deadDraw: Frames;

  // Moves without a choice, or known by heart.
  /** `name`: the opening that this move leads to, where it has just got its name. */
  theory: Frames<{ name: string | null }>;
  forced: Frames;

  // What was wrong with a move.
  allowsMate: Frames<{ n: number }>;
  missedMate: Frames<{ n: number } & Named>;
  hangs: Frames<{ piece: PieceSymbol; square: Square; reply: string }>;
  leaves: Frames<{ piece: PieceSymbol; square: Square; reply: string }>;
  /** `line`: the capture, or the opponent's move before it and the capture. */
  notSaved: Frames<{ piece: PieceSymbol; square: Square; line: string[] }>;
  losesPiece: Frames<{ piece: PieceSymbol; reply: string }>;
  losesPawn: Frames<{ reply: string }>;
  losesMaterial: Frames<{ reply: string }>;
  losesNext: Frames<{ piece: PieceSymbol; reply: string; then: string }>;
  losesToFork: Frames<{ piece: PieceSymbol; reply: string; then: string }>;
  /** `line`: all moves up to the loss, or only the first where they are too many to read. */
  losesLater: Frames<{ piece: PieceSymbol | null; n: number; line: string[] }>;
  letsThrough: Frames<{ square: Square }>;
  /** `square` is null where the piece is the one that has just moved. */
  losesTime: Frames<{ piece: PieceSymbol; square: Square | null; reply: string }>;
  earlyQueen: Frames<{ reply: string }>;
  opensKing: Frames<{ reply: string }>;
  noCastling: Frames;
  checkedOut: Frames<{ reply: string }>;
  getsPinned: Frames<{ piece: PieceSymbol; square: Square; reply: string }>;
  samePiece: Frames;
  tooEarly: Frames;
  edgePawn: Frames;
  edgeKnight: Frames<{ square: Square; squares: number }>;

  // What was missed.
  missedCapture: Frames<{ piece: PieceSymbol } & Named>;
  missedWin: Frames<{ piece: PieceSymbol; then: string } & Named>;
  missedLater: Frames<{ piece: PieceSymbol | null; n: number } & Named>;
  missedPromotion: Frames<{ square: Square } & Named>;

  // The better move: named, or a hint for the one who looks for it (`san` is null).
  better: Frames<{ deeds: Deed[] } & Named>;
  betterPlain: Frames<Named>;
  betterToCastle: Frames<Named>;
  betterToTakeWith: Frames<{ piece: PieceSymbol; isOtherKind: boolean } & Named>;

  // An error of which no reason is certain.
  /** It is small; the better move follows in the next sentence. */
  slight: Frames;
  /** It is small, and that is all there is to say. */
  small: Frames<Named>;
  lostAnyway: Frames<Named>;
  wonAnyway: Frames<Named>;
  swing: Frames<{ from: State; to: State }>;
  /** What the best line does with its move `next`; `isSoon`: at once behind the better move. */
  aim: Frames<{ next: string; isSoon: boolean; deed: Deed } & Named>;

  // Moves that were fine: what the played move does.
  done: {
    castles: Frames;
    takes: Frames<DeedOf<'takes'>>;
    'takes-back': Frames<DeedOf<'takes-back'>>;
    trades: Frames<DeedOf<'trades'>>;
    saves: Frames<DeedOf<'saves'>>;
    attacks: Frames<DeedOf<'attacks'>>;
    pins: Frames<DeedOf<'pins'>>;
    'answers-check': Frames<DeedOf<'answers-check'>>;
    develops: Frames;
    centre: Frames;
    controls: Frames<DeedOf<'controls'>>;
    'opens-way': Frames<DeedOf<'opens-way'>>;
    'pushes-passed': Frames<DeedOf<'pushes-passed'> & { left: number }>;
    'nears-pawn': Frames<DeedOf<'nears-pawn'>>;
    'king-to-centre': Frames;
    'rook-to-file': Frames<DeedOf<'rook-to-file'>>;
    checks: Frames;
    frees: Frames<DeedOf<'frees'>>;
    promotes: Frames<DeedOf<'promotes'>>;
    guards: Frames<DeedOf<'guards'>>;
    presses: Frames<DeedOf<'presses'>>;
    'connects-rooks': Frames;
    'gives-air': Frames;
  };
  /** For any deeds, one or two of them. */
  doneAny: Frames<{ deeds: Deed[] }>;
  /** The engine goes on with `next`. */
  next: Frames<{ next: string; deed: Deed }>;
  /** Nothing more can be said than how the game stands. */
  state: Frames<{ state: State }>;
  /** `me` gives checkmate in `n` moves whatever is played, or is checkmated. */
  mating: Frames<{ n: number }>;
  mated: Frames<{ n: number }>;
  /** Behind what a strong move does: the others were clearly worse. */
  only: Frames<{ state: State }>;
  touchBetter: Frames<{ san: string; deeds: Deed[] }>;
  wonButMissedMate: Frames<{ n: number; san: string }>;
  lostAndAllowsMate: Frames<{ n: number }>;

  /** A sacrifice that works: what is given, and then what comes of it. */
  superb: {
    gives: Frames<Given>;
    /** The opponent is checkmated in `n` moves at the latest. */
    mate: Frames<{ n: number }>;
    /** `san` takes `piece`; `isMore`: with it more has come back than was given. */
    winsBack: Frames<{ san: string; piece: PieceSymbol; isMore: boolean }>;
    promotes: Frames<{ san: string }>;
    /** The line goes on with these checks. */
    checks: Frames<{ sans: string[] }>;
    keeps: Frames<{ state: State }>;
  };

  // What came of a move tried in place of one from the game. `s.san` is the tried move.
  tryBest: Frames;
  tryAsGood: Frames<{ best: string }>;
  tryGood: Frames<{ best: string }>;
  /** `reply` is what the opponent would answer; null where the engine was not asked. */
  tryWorse: Frames<{ reply: string | null; state: State }>;

  tips: Record<TipId, string>;

  /** The end of the review: a few sentences on the whole game. */
  sum: {
    noErrors: (who: Who | 'both') => string;
    /** All of them were small ones. */
    onlySmall: (n: number) => string;
    /** `move` is written with its number: `14.Qd3`. */
    cost: Record<ErrorGroup, (move: string) => string>;
    /** The kind that came most often, two times or more. */
    often: Record<Exclude<ErrorGroup, 'other'>, (n: number) => string>;
    superb: (n: number, move: string) => string;
    strong: (n: number, move: string) => string;
    /** So many of all the moves were the best ones or nearly so. */
    share: (good: number, all: number) => string;
  };
}
