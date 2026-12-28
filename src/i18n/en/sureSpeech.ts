// "Are you sure?": what Tai asks after a gross mistake against the computer. The words stand in one
// line of the screen that never grows: two lines at most, three on a phone 320 px wide. A new text
// has to be measured (e2e/sure.spec.ts does). No two questions in a row begin with the same words,
// and where there are several sentences for one thing they take turns.
import type { Color, PieceSymbol, Square } from '@/chess';
import type { Loss } from '@/review/dangers';

/** What is said of a piece that is lost. */
export interface Loses {
  /** The computer's piece that takes. */
  by: PieceSymbol;
  /** The learner's piece, its colour, and where it is taken. */
  piece: PieceSymbol;
  own: Color;
  square: Square;
  /** What the move itself had taken there: only where that was too little. */
  took: PieceSymbol;
}

export interface SureSpeech {
  ask: {
    /** The piece that has just moved can be taken. */
    moved: string[];
    /** Another one can. */
    another: [string, string];
    /** The same, and the way to see it: a defender helps only where there is none. */
    defence: Record<Exclude<Loss, 'little'>, string>;
    fork: string[];
    mate: string[];
    /** Only where the mate begins with a check. */
    mateByCheck: string;
    queening: string[];
    stalemate: string[];
  };
  /** "Why?" */
  why: {
    /**
     * `free`: nothing can take back. `cheaper`: a cheaper piece takes, and a defender does not
     * help. `little`: the move had taken something, but too little. `outnumbered`: too few defend.
     */
    piece: Record<Loss, ((loses: Loses) => string)[]>;
    /** With a check: the other piece cannot be saved. */
    forkByCheck: (own: Color, piece: PieceSymbol) => string;
    /** Without one: the learner can save either. */
    fork: (own: Color, one: PieceSymbol, other: PieceSymbol) => string;
    /** The same where they are two of a kind. */
    forkOfTwo: string;
    mateNext: string;
    mateLater: string;
    queening: string;
    stalemate: string;
  };
  /** After taking back: what to look for. */
  after: {
    piece: Record<Loss, string[]>;
    fork: string;
    mate: string;
    queening: string;
    stalemate: string;
  };
  /** At a good second move. */
  good: string[];
  /** The best there was, and a piece is lost all the same. */
  least: string;
  last: string;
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

export const sureSpeech: SureSpeech = {
  ask: {
    moved: [
      'Are you sure? Look at what the computer can take now.',
      'Take your time. Is it safe where you went?',
      'Really? Who is looking at that square now?',
    ],
    another: [
      'Are you sure? One of your pieces is still under attack.',
      'Really? What will the computer take first?',
    ],
    defence: {
      free: 'Wait a moment. Are all your pieces protected?',
      cheaper: 'Wait a moment. Is something cheaper attacking your piece?',
      outnumbered: 'Wait a moment. Do you have enough defenders?',
    },
    fork: [
      'Are you sure? Look for a double attack.',
      'Take your time. One reply hits two targets at once.',
      'Really? Which reply would you like least?',
    ],
    mate: ['Are you sure? Is your king safe?', 'Take your time. Check on your king first.'],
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
    piece: {
      free: [
        (loses) => `${takes(loses)} for free.`,
        ({ by, square }) => `The ${PIECES[by]} takes on ${square}, and nothing can take back.`,
        ({ by, piece, square }) =>
          `Nobody guards the ${PIECES[piece]} on ${square}: the ${PIECES[by]} just takes it.`,
      ],
      cheaper: [
        (loses) => `${takes(loses)}: a bad trade for you.`,
        ({ by, piece }) =>
          `A defender is no help: a ${PIECES[by]} is worth less than a ${PIECES[piece]}.`,
        ({ by, piece }) => `For your ${PIECES[piece]} you would get only a ${PIECES[by]}.`,
      ],
      little: [
        (loses) => `${takes(loses)}: too much for a ${PIECES[loses.took]}.`,
        ({ by, piece, took }) =>
          `A ${PIECES[piece]} for a ${PIECES[took]}? The ${PIECES[by]} simply takes it.`,
        ({ piece, took }) => `You take a ${PIECES[took]}, but you lose a ${PIECES[piece]}.`,
      ],
      outnumbered: [
        (loses) => `${takes(loses)}: too few defenders.`,
        ({ square }) => `On ${square} there are more attackers than defenders.`,
      ],
    },
    forkByCheck: (_own, piece) => `A double attack: there is no time to save the ${PIECES[piece]}.`,
    fork: (_own, one, other) =>
      `A double attack on ${PIECES[one]} and ${PIECES[other]}: you can save only one.`,
    forkOfTwo: 'A double attack on two pieces: you can save only one.',
    mateNext: 'The computer mates on the next move.',
    mateLater: 'This move begins a mate that cannot be stopped.',
    queening: 'The pawn becomes a queen and cannot be stopped.',
    stalemate: 'No move and no check: that is stalemate, a draw.',
  },
  after: {
    piece: {
      free: [
        'Look for a move that leaves everything protected.',
        'Before you move: is everything still protected?',
        'First picture the reply, then move.',
      ],
      cheaper: [
        'A defender is not enough: keep away from cheaper pieces.',
        'Before you move: can something cheaper take your piece?',
      ],
      little: ['Count it: what do you take, and what do you give?', 'Take only what is worth it.'],
      outnumbered: [
        'Count the attackers and the defenders.',
        'Look for a move with enough defenders.',
      ],
    },
    fork: 'Look for a move that allows no double attack.',
    mate: 'Protect your king first.',
    queening: 'Stop the pawn first.',
    stalemate: 'Leave the computer at least one move.',
  },
  good: ['That is safer.', 'Much better.', 'Now everything is in place.'],
  least: 'Better, though one piece can no longer be saved.',
  last: 'That was the last question of this game. Over to you!',
};
