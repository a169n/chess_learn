// What a review is made of. The comment at the top of './index.ts' says how it is used.
import type { Color, Label, PieceSymbol, Square } from '@/chess';
import type { Score } from '@/engine';

/** What the engine thinks of one position of the game. */
export interface PositionEval {
  /** The position, as the game has it. */
  fen: string;
  /** The depth the lines were found at; 0 where the game is over. */
  depth: number;
  /**
   * The engine's lines, best first: scores from White's side, moves in UCI. Empty where the
   * game is over at this position; the position itself then says how it ended.
   */
  lines: { score: Score; pv: string[] }[];
}

/**
 * Something that was wrong with a move, confirmed by the engine's lines or by the rules of
 * chess. Moves are in SAN.
 */
export type Fact =
  /** The opponent can now give checkmate in `n` moves. */
  | { kind: 'allows-mate'; n: number }
  /** The mover had checkmate in `n` moves, starting with `san`, and it is gone. */
  | { kind: 'missed-mate'; n: number; san: string }
  /**
   * The piece on `square` has no defender and is taken for good. `why`: it was under attack
   * before the move already, or the piece that moved was its defender.
   */
  | {
      kind: 'hangs-piece';
      piece: PieceSymbol;
      square: Square;
      capturedBy: string;
      why?: 'attacked' | 'left';
    }
  /**
   * The reply `after` takes a defended piece, and the mover does not get enough for it.
   * `piece` is null where that piece is only traded and the loss is another one. `on` and `by`:
   * it is the piece that has just moved, and cheaper ones (each kind once, the reply's first)
   * can take it there.
   */
  | {
      kind: 'loses-material';
      piece: PieceSymbol | null;
      after: string;
      attackedOn?: Square;
      on?: Square;
      by?: PieceSymbol[];
    }
  /**
   * The opponent plays `after` and takes the piece with the move behind it, `then`.
   * `attackedOn`: it stood there and could be taken already before the move.
   */
  | {
      kind: 'loses-next';
      piece: PieceSymbol;
      after: string;
      then: string;
      isFork?: boolean;
      attackedOn?: Square;
    }
  /**
   * The opponent wins material with the move number `n` of the engine's line, `line`, and
   * keeps it. `piece` is null where it is not the worth of one piece.
   */
  | { kind: 'loses-later'; piece: PieceSymbol | null; n: number; line: string[] }
  /** The opponent's pawn, now on `square`, becomes a queen. */
  | { kind: 'lets-through'; square: Square }
  /** `san` would have taken a piece and won material. */
  | { kind: 'missed-capture'; piece: PieceSymbol; san: string }
  /** `san` would have won a piece with the move behind it, `then`. */
  | { kind: 'missed-win'; piece: PieceSymbol; san: string; then: string }
  /** The mover would have won material with its move number `n`, beginning with `san`. */
  | { kind: 'missed-later'; piece: PieceSymbol | null; n: number; san: string }
  /** The mover's pawn on `square` would have become a queen, beginning with `san`. */
  | { kind: 'missed-promotion'; square: Square; san: string }
  /**
   * The reply `after` attacks a piece, and the next move goes to bringing it away: the piece
   * on `square`, or the one that has just moved where there is no `square`.
   */
  | { kind: 'loses-time'; piece: PieceSymbol; square?: Square; after: string }
  /** The same in the opening, where the piece that has just moved is the queen. */
  | { kind: 'early-queen'; after: string }
  /** The piece that moved opened a line to its own king, and the reply gives check along it. */
  | { kind: 'opens-king'; after: string }
  /** The king has moved and can never castle; `after` is the check that made it move. */
  | { kind: 'no-castling'; after?: string }
  /** The reply `after` pins the piece on `square` to its king. */
  | { kind: 'gets-pinned'; piece: PieceSymbol; square: Square; after: string }
  /** In the opening: a piece moves for the second time, others have not moved at all. */
  | { kind: 'same-piece'; piece: PieceSymbol }
  /** In the opening: the queen, a rook or the king moves before the knights and bishops. */
  | { kind: 'too-early'; piece: PieceSymbol }
  /** In the opening: a move of a pawn on the edge. */
  | { kind: 'edge-pawn' }
  /** A knight goes to the edge, where it controls `squares` squares. */
  | { kind: 'edge-knight'; square: Square; squares: number }
  /** Nothing is confirmed against the played move; `san` was better. */
  | { kind: 'better-move'; san: string };

/** Something the best move does and the played move does not. It never names the move. */
export type Deed =
  | { kind: 'castles' }
  /** It takes on the same square, with a piece of another kind (`piece`) or another of the kind. */
  | { kind: 'other-taker'; piece: PieceSymbol; isOtherKind: boolean }
  /** The same pawn move with another piece in the end. */
  | { kind: 'other-promotion'; piece: PieceSymbol }
  /** A piece that could be taken with gain cannot be any more: it has moved, or is defended. */
  | { kind: 'saves'; piece: PieceSymbol; square: Square; how: 'moves' | 'defends' | 'other' }
  /** `isWon`: a knight or more, and it is not paid for. */
  | { kind: 'takes'; piece: PieceSymbol; square: Square; isWon?: true }
  /** It takes where the opponent has just taken. */
  | { kind: 'takes-back'; square: Square }
  /** A trade of two pieces of the same worth. */
  | { kind: 'trades'; own: PieceSymbol; piece: PieceSymbol }
  /** It attacks pieces that could then be taken with gain. */
  | { kind: 'attacks'; targets: { piece: PieceSymbol; square: Square }[] }
  | { kind: 'pins'; piece: PieceSymbol; square: Square }
  /** The answer to a check: with the king, or by putting something in the way. */
  | { kind: 'answers-check'; how: 'king' | 'cover' }
  | { kind: 'develops' }
  /** A pawn goes to one of the four squares in the centre. */
  | { kind: 'centre' }
  /** A pawn beside the centre takes control of the square in it. */
  | { kind: 'controls'; square: Square }
  /** It moves out of the way of the piece on `square`. */
  | { kind: 'opens-way'; piece: PieceSymbol; square: Square }
  | { kind: 'pushes-passed'; square: Square }
  /** It controls the square that the opponent's passed pawn on `square` goes to otherwise. */
  | { kind: 'stops-pawn'; square: Square }
  /** The king gets closer to a passed pawn. */
  | { kind: 'nears-pawn'; square: Square }
  | { kind: 'king-to-centre' }
  | { kind: 'rook-to-file'; isOpen: boolean }
  | { kind: 'checks' }
  /** The piece can go to more squares than before. */
  | { kind: 'frees'; piece: PieceSymbol; from: number; to: number }
  /** The opponent's strongest reply to the played move is not possible after it. */
  | { kind: 'prevents'; san: string }
  // The rest is said of played moves alone (`playedDeeds`).
  /** A pawn becomes this piece. */
  | { kind: 'promotes'; piece: PieceSymbol }
  /** It defends a piece of its own that had no defender. */
  | { kind: 'guards'; piece: PieceSymbol; square: Square; wasAttacked?: true }
  /** It attacks a piece that cannot be taken with gain yet. `isLoose`: nothing defends it. */
  | { kind: 'presses'; piece: PieceSymbol; square: Square; isLoose?: true }
  /** Nothing stands between the two rooks any more. */
  | { kind: 'connects-rooks' }
  /** A pawn before the king makes room for it to step off the first rank. */
  | { kind: 'gives-air' };

/** What a line does some moves later: the move `san` of the side that began it. */
export interface Later {
  san: string;
  deed: Deed;
  /** It is the very next move of that side. */
  isSoon: boolean;
  /**
   * The opponent's move that it needs first. null where it could be played on the board as it
   * stands, and says the same there.
   */
  reply: string | null;
}

/** What a sacrifice gives up, and what the engine's line shows for it. */
export interface Gift {
  /** The piece that can be taken, and what the move itself has taken. */
  gives: PieceSymbol;
  got: PieceSymbol | null;
  /** The opponent's best answer takes it. */
  isTaken: boolean;
  gain:
    | { kind: 'mate'; n: number }
    /** Whoever takes the piece is checkmated in `n` moves. */
    | { kind: 'punishes'; n: number }
    | { kind: 'winsBack'; san: string; piece: PieceSymbol; isMore: boolean }
    | { kind: 'promotes'; san: string }
    | { kind: 'checks'; sans: string[] }
    /** The best answer is `reply`, and it does not take the piece. */
    | { kind: 'declined'; reply: string }
    /** `isBehind`: at the end of the line the piece is still missing. */
    | { kind: 'keeps'; isBehind: boolean };
}

/** A piece that is put where it can be taken, by a move that begins a forced mate. */
export interface MateOffer {
  piece: PieceSymbol;
  /** The capture, and the move behind it. */
  reply: string;
  then: string;
  /** There is no other move than to take it. */
  isForced: boolean;
}

export interface MoveReview {
  /** The ply of the position after the move, counted as `TreeNode.ply` is: 1 for 1.e4. */
  ply: number;
  color: Color;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  /** The mover's chance of winning, 0 to 100, before the move. */
  winBefore: number;
  /** The mover's chance of winning after the move. */
  winAfter: number;
  /**
   * `winBefore - winAfter`. It can be a little below 0: the engine sees one move further
   * after the move than before it.
   */
  loss: number;
  label: Label;
  /** 0 to 100. */
  accuracy: number;
  /**
   * The engine's first choice and its line in SAN, this move included, up to 6 plies.
   * null only where the engine was not asked: the game was already a dead draw.
   */
  best: { uci: string; san: string; line: string[] } | null;
  /** At most two, most important first. Empty for a move that was as good as the best one. */
  facts: Fact[];
  /**
   * Of an error or a good move: what the best move does and this one does not. At most two,
   * perhaps none.
   */
  deeds: Deed[];
  /** Of a move that is no error: what it does, most important first. Perhaps nothing. */
  done: Deed[];
  /**
   * What the engine's line does later on: of an error the line of the best move, where the
   * played one does not come to it; of another move the line behind it.
   */
  later: Later | null;
  /** The best line plays this very move later on: it came too early. */
  tooSoon: boolean;
  /**
   * Of a mistake or worse for which no fact speaks: the opponent's best answer, where it takes,
   * checks or threatens something. `takes` is the piece it takes.
   */
  answer: { san: string; takes: PieceSymbol | null } | null;
  /** Checkmate in so many moves after this one: more than 0 when the mover gives it. */
  mateIn: number | null;
  /** The same before the move. */
  mateBefore: number | null;
  /** Of a move that begins a forced mate by giving up a piece; `gift` says it of a brilliant one. */
  mateOffer: MateOffer | null;
  /** Of a brilliant move (`superb`): what it gives up and gets. */
  gift: Gift | null;
  /** Of a move of the opening book: the name of the opening, where this move gives it one. */
  opening: string | null;
}

export interface GameReview {
  moves: MoveReview[];
  /** 0 to 100 for each side. 100 for a side that has made no move. */
  accuracy: { w: number; b: number };
  counts: { w: Record<Label, number>; b: Record<Label, number> };
  /** `ply` is that of the last named position, counted as `MoveReview.ply` is. */
  opening: { eco: string; name: string; ply: number } | null;
  depth: number;
  /**
   * The evaluations the review was made from: one for the position before the first move
   * and one after each move, so `evals[i + 1]` is the position after `moves[i]`.
   */
  evals: PositionEval[];
}
