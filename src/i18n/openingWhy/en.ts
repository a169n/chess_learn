// What the board says to a move that is not of the line: a sentence for every reason that
// src/content/openings/reasons.ts can find. {move} is the move that was tried and {reply} the
// opponent's best answer; both are drawn as moves.
import type { PieceSymbol } from '@/chess';
import type { Named, WhyKind } from '@/content/openings/answers';

const NAME: Record<PieceSymbol, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};
const on = ({ piece, square }: Named) => `the ${NAME[piece]} on ${square}`;
const your = ({ piece, square }: Named) => `your ${NAME[piece]} on ${square}`;

export type WhyTexts = Record<WhyKind, (first: Named, second: Named) => string>;

export const openingWhy: WhyTexts = {
  'king-walks': () => 'After {move} you can no longer castle, and the king stays in the centre.',
  'rook-leaves': () => 'The rook has left its corner: castling on that side is gone.',
  'early-queen': () =>
    'The queen comes out before the knights and bishops. The opponent will attack it and bring out pieces at the same time.',
  'opens-king': () => 'The f-pawn was covering your king. After {move} a diagonal to it is open.',
  'blocks-pawn': (piece, pawn) =>
    `The ${NAME[piece.piece]} on ${piece.square} stands in the way of the pawn on ${pawn.square}, which can no longer step into the centre.`,
  'blocks-bishop': (bishop) => `This pawn closes the way of ${your(bishop)}.`,
  'back-home': ({ piece }) =>
    `The ${NAME[piece]} goes back to where it came from: time is spent, and nothing new is on the board.`,
  'same-piece': ({ piece }, home) =>
    `The ${NAME[piece]} moves again, while ${your(home)} has not moved at all.`,
  'pawn-instead': (home) =>
    `{move} is a pawn move, and ${your(home)} is still at home. The opponent answers {reply}.`,
  'edge-knight': () =>
    'From the edge a knight sees four squares at most; from the centre it sees eight.',
  'edge-pawn': (home) =>
    `A pawn at the edge helps neither the centre nor the pieces: ${your(home)} is still at home.`,
  shield: () => 'This pawn was sheltering your king, and pawns do not go back.',
  'g-pawn': () => 'The g-pawn has gone far ahead, and your king can no longer hide on that side.',
  'no-recapture': ({ piece }) =>
    `The opponent has just taken a ${NAME[piece]}, and {move} gets nothing back for it.`,
  'passes-by': ({ piece }) => `You could take a ${NAME[piece]} here, and {move} passes it by.`,
  'king-stays': () => '{move} can wait: your king is still in the middle of the board.',
  hits: ({ piece }) => `{reply} attacks the ${NAME[piece]} at once, and it has to move again.`,
  'hits-queen': () => 'The queen cannot stay there: {reply} attacks it, and you lose a move.',
  'hits-other': (piece) =>
    `{reply} attacks ${your(piece)}, and your next move goes into saving it.`,
  pins: (piece) => `{reply} pins ${your(piece)}: your king stands behind it.`,
  check: () => 'After {reply} you have to answer a check instead of following your own plan.',
  takes: (piece) => `The opponent answers {reply}, and ${on(piece)} is gone.`,
  swaps: (piece) => `The opponent exchanges ${on(piece)} at once: {reply}.`,
  castles: () => '{reply}, and the opponent’s king is safe, while yours is still in the centre.',
  centre: () => 'After {move} the opponent puts a pawn into the centre undisturbed: {reply}.',
  develops: (home) =>
    `The opponent brings out a piece with {reply}, and ${your(home)} is still at home.`,
  mates: () => '{move} is answered by {reply}, and that is mate.',
  gone: (piece) => `After {move} comes {reply}, and ${on(piece)} is lost.`,
  'pawn-gone': ({ square }) => `{reply} takes the pawn on ${square} for nothing.`,
  'for-less': ({ piece }) => `After {reply} you give a ${NAME[piece]} and get less for it.`,
  'bad-trade': (got, given) =>
    `For a ${NAME[got.piece]} you have given a ${NAME[given.piece]}: {reply}.`,
  fork: (first, second) =>
    first.piece === 'k'
      ? `{reply} is a fork: a check, and ${on(second)} is attacked as well.`
      : `{reply} attacks ${on(first)} and ${on(second)} at once: you cannot save both.`,
  'no-rescue': (piece) => `{reply} attacks ${on(piece)}, and it can no longer be saved.`,
  castled: () => 'Castling is good here too: the king gets to safety. This line has another move.',
  attacks: (piece) =>
    `{move} is good as well: ${on(piece)} is attacked. This line looks at another move.`,
  captures: ({ piece }) =>
    `You may take the ${NAME[piece]} as well, that is no mistake. This line goes another way.`,
  out: ({ piece }) =>
    `{move} is good as well: the ${NAME[piece]} joins the game. This line has another move in its place.`,
  'in-centre': () =>
    '{move} is good as well: the pawn steps into the centre. Only that is another line.',
  'opens-bishop': ({ square }) =>
    `{move} is good as well: it opens the way of the bishop on ${square}. The plan of this line is another one.`,
};
