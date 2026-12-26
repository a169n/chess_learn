/** Strings of the board kit: the board, its pieces and the promotion picker. */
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
  /** The picker that asks what a pawn becomes on the last rank. */
  promotion: {
    title: 'Promote to',
    q: 'Queen',
    r: 'Rook',
    b: 'Bishop',
    n: 'Knight',
    cancel: 'Cancel',
  },
};
