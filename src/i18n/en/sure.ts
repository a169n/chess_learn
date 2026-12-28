// "Are you sure?": what Tai asks after a gross mistake against the computer. The words stand in one
// line of the screen that never grows: two lines at most, three on a phone 320 px wide. A new text
// has to be measured (e2e/sure.spec.ts does). No two in a row begin with the same words.
import type { Color, PieceSymbol } from '@/chess';

/** What is said of a piece that is lost: which piece takes it, and what the move had taken. */
export interface Loses {
  /** The computer's piece that takes. */
  by: PieceSymbol;
  /** The learner's piece, and its colour. */
  piece: PieceSymbol;
  own: Color;
}

const PIECES: Record<PieceSymbol, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};
const takes = ({ by, piece }: Loses) => `The ${PIECES[by]} takes your ${PIECES[piece]}`;

export const sure = {
  ask: {
    /** The piece that has just moved can be taken. */
    moved: [
      'Are you sure? Look at what the computer can take now.',
      'Take your time. Is it safe where you went?',
      'Really? Who is looking at that square now?',
    ],
    /** Another one can. */
    another: [
      'Are you sure? One of your pieces is still under attack.',
      'Wait a moment. Are all your pieces protected?',
      'Really? What will the computer take first?',
    ],
    fork: [
      'Are you sure? Look for a double attack.',
      'Take your time. One reply hits two targets at once.',
      'Really? Which reply would you like least?',
    ],
    mate: ['Are you sure? Is your king safe?', 'Take your time. Check on your king first.'],
    /** Only where the mate begins with a check. */
    mateByCheck: 'Wait a moment. Where does your king go after a check?',
    queening: [
      'Are you sure? Where is that pawn going?',
      'Take your time. One pawn is very close to its goal.',
    ],
    stalemate: [
      'Are you sure? Does the computer have a move?',
      'Wait a moment. Which move does that leave the computer?',
    ],
  },
  why: {
    /** Nothing can take back. */
    free: (loses: Loses) => `${takes(loses)} for free.`,
    cheaper: (loses: Loses) => `${takes(loses)}: a bad trade for you.`,
    little: (loses: Loses, took: PieceSymbol) => `${takes(loses)}: too much for a ${PIECES[took]}.`,
    outnumbered: (loses: Loses) => `${takes(loses)}: too few defenders.`,
    fork: ({ piece }: Loses) => `A double attack: there is no time to save the ${PIECES[piece]}.`,
    mateNext: 'The computer mates on the next move.',
    mateLater: 'This move begins a mate that cannot be stopped.',
    queening: 'The pawn becomes a queen and cannot be stopped.',
    stalemate: 'No move and no check: that is stalemate, a draw.',
  },
  /** After taking back: what to look for. */
  after: {
    piece: 'Look for a move that leaves everything protected.',
    fork: 'Look for a move that allows no double attack.',
    mate: 'Protect your king first.',
    queening: 'Stop the pawn first.',
    stalemate: 'Leave the computer at least one move.',
  },
  good: ['That is safer.', 'Much better.', 'Now everything is in place.'],
  last: 'That was the last question of this game. Over to you!',
  actions: {
    back: 'Take back',
    keep: 'Keep it',
    why: 'Why?',
    off: 'Stop asking',
  },
  /** For whoever hears the question. */
  escape: 'The Escape key takes the move back.',
  isOff: '“Are you sure?” is off. You can switch it on in the settings.',
  setting: '“Are you sure?”',
  /** On the start screen, in one line where there is room. */
  startNote: 'After a gross mistake Tai offers the move back.',
  settingNote:
    'After a gross mistake Tai asks, and offers the move back. That is help, so it is off at first.',
  /** At the end of the game. */
  result: (asked: number, back: number) =>
    asked === 0
      ? '“Are you sure?” was never asked.'
      : `“Are you sure?” was asked: ${asked}, moves taken back: ${back}.`,
  /** In the review, which does not know the moves that were taken back. */
  review: (asked: number, back: number) =>
    back === 0
      ? `“Are you sure?” was asked: ${asked}. No move was taken back.`
      : `“Are you sure?” was asked: ${asked}. Moves taken back: ${back}. They are not in this review.`,
};
