// The words every chess module shares. Positions travel between modules as FEN strings
// and moves as plain objects, so nothing outside src/chess depends on chess.js.

/** A square name: 'a1' … 'h8'. */
export type Square = string;

export type Color = 'w' | 'b';

export type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

/** A move as the board reports it. `promotion` is needed when a pawn reaches the last rank. */
export interface MoveInput {
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
}

/** A legal move that has been played, with the position it leads to. */
export interface MoveResult {
  /** The position after the move. */
  fen: string;
  /** Standard algebraic notation, as chess.js writes it: 'Nf3', 'exd5', 'O-O', 'e8=Q#'. */
  san: string;
  /** The move as engines write it: 'g1f3', 'e7e8q'. Castling is the king's move: 'e1g1'. */
  uci: string;
  from: Square;
  to: Square;
  /** The piece that moved; for a promotion this is the pawn. */
  piece: PieceSymbol;
  color: Color;
  /** The captured piece. Present for every capture, en passant included. */
  captured?: PieceSymbol;
  /** The piece a pawn became. Present only for promotions. */
  promotion?: PieceSymbol;
  /** True for every capture, en passant included. */
  isCapture: boolean;
  isCastle: boolean;
  isEnPassant: boolean;
  /** The move gives check; true for checkmate as well. */
  isCheck: boolean;
  isCheckmate: boolean;
}
