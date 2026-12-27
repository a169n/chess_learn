// Why a move that is not of the line is good, or is not: what can be seen on the board after it
// and after the opponent's best reply. For `npm run openings:check`, which writes it into the file
// of answers; the words are in the dictionaries (openingTrainer.drill.why). Every kind is a
// statement that the rules of chess confirm, and none is said where the move of the line does the
// same: it would explain nothing.
import { applyMove, kingSquare, pieceAt, PIECE_VALUE, type MoveResult, type Square } from '@/chess';
import {
  attacks,
  canCastleLater,
  isMinorHome,
  minorsAtHome,
  other,
  piecesOf,
  pinnedBy,
  rankFor,
  threatTo,
  type Standing,
} from '@/review/board';
import type { Loss, Named, Why } from './answers';

const CENTRE = ['d4', 'e4', 'd5', 'e5'];
const MINORS = ['b1', 'g1', 'c1', 'f1', 'b8', 'g8', 'c8', 'f8'] as Square[];

const named = ({ type, square }: Pick<Standing, 'type' | 'square'>): Named => ({
  piece: type,
  square,
});

/** A knight or a bishop of the side that has not moved yet: the first that a beginner would. */
function homeMinor(fen: string, color: 'w' | 'b', but?: Square): Named | null {
  for (const square of MINORS) {
    if (square === but) continue;
    const piece = pieceAt(fen, square);
    if (piece?.color === color && isMinorHome(color, square, piece.type)) {
      return { piece: piece.type, square };
    }
  }
  return null;
}

const isEdge = (square: Square) => square[0] === 'a' || square[0] === 'h';
const isFirstRank = (square: Square, color: 'w' | 'b') => rankFor(square, color) === 1;

/** The advice of the opening holds while pieces are still at home. */
export const isEarly = (before: string, color: 'w' | 'b') =>
  Number(before.split(' ')[5]) <= 10 && minorsAtHome(before, color) >= 2;

/**
 * A move a beginner is not to be praised for, whatever the engine says of it on the first moves:
 * a pawn at the edge, the pawn before the king, the queen or the king before the other pieces.
 */
export function isBadHabit(move: MoveResult, before: string): boolean {
  const { piece, color, from } = move;
  if (move.isCapture || move.isCheck || move.isCastle || !isEarly(before, color)) return false;
  if (threatTo(before, from) >= 1) return false;
  if (piece === 'p') return isEdge(from) || (from[0] === 'f' && rankFor(from, color) === 2);
  return piece === 'k' || piece === 'r' || (piece === 'q' && minorsAtHome(before, color) >= 3);
}

/** What is to be said against the move itself, the most telling first. */
function againstMove(before: string, move: MoveResult): Why[] {
  const { piece, color, from, to, fen } = move;
  const king = kingSquare(fen, color)!;
  const isQuiet = !move.isCapture && !move.isCheck && !move.isCastle;
  const isDriven = threatTo(before, from) >= 1;
  const home = homeMinor(fen, color, to);
  const isAtHome = king[0] === 'e' && isFirstRank(king, color);
  const found: Why[] = [];

  if (piece === 'k' && !move.isCastle && canCastleLater(before, color)) {
    found.push({ kind: 'king-walks' });
  }
  if (piece === 'r' && isAtHome && isFirstRank(from, color) && isEdge(from)) {
    const rights = (text: string) => text.split(' ')[2].length;
    if (rights(fen) < rights(before)) found.push({ kind: 'rook-leaves' });
  }
  if (!isQuiet || isDriven) return found;

  if (piece === 'q' && minorsAtHome(fen, color) >= 3) found.push({ kind: 'early-queen' });
  if (piece === 'p' && from[0] === 'f' && rankFor(from, color) === 2) {
    // From e1 the way to h4 is open now, from g1 the one to a7.
    if ((king[0] === 'e' || king[0] === 'g') && isFirstRank(king, color)) {
      found.push({ kind: 'opens-king' });
    }
  }
  if (piece !== 'p' && (to[0] === 'd' || to[0] === 'e') && rankFor(to, color) === 3) {
    const square: Square = `${to[0]}${color === 'w' ? 2 : 7}`;
    const pawn = pieceAt(fen, square);
    if (pawn?.type === 'p' && pawn.color === color) {
      found.push({
        kind: 'blocks-pawn',
        what: [
          { piece, square: to },
          { piece: 'p', square },
        ],
      });
    }
  }
  if (piece === 'p' && rankFor(to, color) === 3 && (to[0] === 'd' || to[0] === 'e')) {
    const square: Square = `${to[0] === 'e' ? 'c' : 'f'}${color === 'w' ? 1 : 8}`;
    // It has no other way out while the pawn on its other side stands at home.
    const door: Square = `${to[0] === 'e' ? 'b' : 'g'}${color === 'w' ? 2 : 7}`;
    const isShut = pieceAt(fen, door)?.type === 'p';
    if (isShut && pieceAt(fen, square)?.type === 'b') {
      found.push({ kind: 'blocks-bishop', what: [{ piece: 'b', square }] });
    }
  }
  if (isMinorHome(color, to, piece))
    found.push({ kind: 'back-home', what: [{ piece, square: to }] });
  if (home && isEarly(before, color) && !isMinorHome(color, to, piece)) {
    if ((piece === 'n' || piece === 'b') && !isMinorHome(color, from, piece)) {
      found.push({ kind: 'same-piece', what: [{ piece, square: to }, home] });
    }
  }
  if (piece === 'p' && !isEdge(from) && !CENTRE.includes(to) && home && isEarly(before, color)) {
    found.push({ kind: 'pawn-instead', what: [home] });
  }
  if (piece === 'n' && isEdge(to)) found.push({ kind: 'edge-knight' });
  if (piece === 'p' && isEdge(from) && home) found.push({ kind: 'edge-pawn', what: [home] });
  if (piece === 'p' && !isAtHome && isFirstRank(king, color) && rankFor(from, color) === 2) {
    const files = Math.abs(from.charCodeAt(0) - king.charCodeAt(0));
    if (files <= 1) found.push({ kind: 'shield' });
  }
  if (piece === 'p' && isAtHome && from[0] === 'g' && rankFor(to, color) === 4) {
    found.push({ kind: 'g-pawn' });
  }
  return found;
}

/** The piece of the learner's that the reply attacks and that then has to go. */
function hitBy(move: MoveResult, reply: MoveResult, next: MoveResult | undefined): Named | null {
  if (!next || reply.isCapture || next.isCapture || reply.isCheck || next.piece === 'k')
    return null;
  const { from: square, piece } = next;
  const isHit =
    attacks(reply.fen, reply.to, square) &&
    threatTo(reply.fen, square) >= 1 &&
    threatTo(move.fen, square) < 1;
  return isHit && piece !== 'p' ? { piece, square } : null;
}

/** What the reply does. `line` are the moves the engine expects after the move, the reply first. */
function againstReply(move: MoveResult, line: MoveResult[]): Why[] {
  const [reply, next] = line;
  if (!reply) return [];
  const { color } = move;
  const found: Why[] = [];
  const hit = hitBy(move, reply, next);
  if (hit) {
    const kind = hit.square !== move.to ? 'hits-other' : hit.piece === 'q' ? 'hits-queen' : 'hits';
    found.push({ kind, what: [hit] });
  }
  const pinned = pinnedBy(reply.fen, reply.to);
  if (pinned && pinned.type !== 'p' && !reply.isCapture) {
    if (!attacks(reply.fen, pinned.square, reply.to)) {
      found.push({ kind: 'pins', what: [named(pinned)] });
    }
  }
  if (reply.isCheck) found.push({ kind: 'check' });
  if (reply.captured && !reply.isCheck && next) {
    const taken = { piece: reply.captured, square: reply.to };
    const isBack = next.isCapture && next.to === reply.to;
    if (isBack && taken.square === move.to && !move.isCapture) {
      found.push({ kind: 'swaps', what: [taken] });
    } else if (!isBack && !move.isCapture) {
      found.push({ kind: 'takes', what: [taken] });
    }
  }
  const king = kingSquare(reply.fen, color)!;
  const isInCentre = king[0] === 'e' && isFirstRank(king, color);
  if (reply.isCastle && isInCentre) found.push({ kind: 'castles' });
  if (reply.piece === 'p' && CENTRE.includes(reply.to) && !reply.isCapture) {
    found.push({ kind: 'centre' });
  }
  const home = homeMinor(reply.fen, color, move.to);
  const isReplyOut =
    isMinorHome(other(color), reply.from, reply.piece) && !isFirstRank(reply.to, other(color));
  if (isReplyOut && home && !isMinorHome(color, move.from, move.piece)) {
    found.push({ kind: 'develops', what: [home] });
  }
  return found;
}

/** How the material goes that is lost. */
function howLost(move: MoveResult, line: MoveResult[], lost: Loss): Why | null {
  const [reply, next, then] = line;
  if (!reply) return null;
  if (lost === '#') return reply.isCheckmate ? { kind: 'mates' } : null;
  const isMinor = lost === 'm' || lost === 'r' || lost === 'q';
  if (move.captured && reply.captured && reply.to === move.to) {
    if (PIECE_VALUE[move.piece] <= PIECE_VALUE[move.captured]) return null;
    const given: Named = { piece: move.piece, square: move.to };
    return { kind: 'bad-trade', what: [{ piece: move.captured, square: move.to }, given] };
  }
  if (reply.captured && !(next?.isCapture && next.to === reply.to)) {
    const taken: Named = { piece: reply.captured, square: reply.to };
    if (lost !== 'p' && PIECE_VALUE[taken.piece] >= 3) return { kind: 'gone', what: [taken] };
    if (lost === 'p' && taken.piece === 'p') return { kind: 'pawn-gone', what: [taken] };
  }
  if (reply.captured && next?.isCapture && next.to === reply.to) {
    const isDearer = PIECE_VALUE[reply.captured] > PIECE_VALUE[reply.piece];
    if (isDearer) return { kind: 'for-less', what: [{ piece: reply.captured, square: reply.to }] };
  }
  if (!isMinor || reply.isCapture || !then?.captured) return null;
  // Two at once, and one of them is taken two moves later.
  const hit = piecesOf(reply.fen).filter(
    ({ square, color, type }) =>
      color === move.color &&
      type !== 'p' &&
      attacks(reply.fen, reply.to, square) &&
      (type === 'k' || threatTo(reply.fen, square) >= 2),
  );
  const isTakenByIt =
    then.from === reply.to &&
    hit.some(({ square, type }) => square === then.to && type === then.captured);
  if (hit.length >= 2 && isTakenByIt) {
    const taken = hit.find(({ square }) => square === then.to)!;
    const more = hit
      .filter((each) => each !== taken)
      .sort((a, b) => (b.type === 'k' ? 1 : 0) - (a.type === 'k' ? 1 : 0));
    return { kind: 'fork', what: [named(more[0]), named(taken)] };
  }
  if (hit.length === 1 && hit[0].type !== 'k' && then.to === hit[0].square) {
    if (then.captured !== hit[0].type) return null;
    return { kind: 'no-rescue', what: [named(hit[0])] };
  }
  return null;
}

/** What is good about a move. */
function praise(move: MoveResult): Why | null {
  const { piece, color, from, to, fen } = move;
  if (move.isCastle) return { kind: 'castled' };
  const target = piecesOf(fen).find(
    ({ square, color: side, type }) =>
      side !== color &&
      'nbrq'.includes(type) &&
      attacks(fen, to, square) &&
      threatTo(fen, square) >= 2,
  );
  if (target && !move.isCheck) return { kind: 'attacks', what: [named(target)] };
  if (move.captured) return { kind: 'captures', what: [{ piece: move.captured, square: to }] };
  if (isMinorHome(color, from, piece)) return { kind: 'out', what: [{ piece, square: to }] };
  if (piece === 'p' && CENTRE.includes(to)) return { kind: 'in-centre' };
  if (piece === 'p' && 'debg'.includes(from[0]) && rankFor(from, color) === 2) {
    const files = from[0] === 'e' ? 'f' : from[0] === 'g' ? 'f' : 'c';
    const square: Square = `${files}${color === 'w' ? 1 : 8}`;
    const bishop = pieceAt(fen, square);
    if (bishop?.type === 'b' && bishop.color === color) {
      return { kind: 'opens-bishop', what: [{ piece: 'b', square }] };
    }
  }
  return null;
}

const playOut = (fen: string, moves: string[]): MoveResult[] => {
  const line: MoveResult[] = [];
  for (const uci of moves) {
    const played = applyMove(line.at(-1)?.fen ?? fen, uci);
    if (!played) break;
    line.push(played);
  }
  return line;
};

export interface Rated {
  /** The moves the engine expects, in UCI, this one first. */
  moves: string[];
}

/**
 * The reason for what is said of a move. `own` is the move of the line, `last` the opponent's
 * move before it. null: nothing certain is to be seen, and the text is a general one.
 */
export function whyOf(
  before: string,
  tried: Rated,
  own: Rated,
  answer: { isGood: boolean; lost?: Loss },
  last?: MoveResult,
): Why | null {
  const [move, ...line] = playOut(before, tried.moves);
  const [best, ...expected] = playOut(before, own.moves);
  if (!move || !best) return null;
  if (answer.isGood) return praise(move);
  if (answer.lost) return howLost(move, line, answer.lost);

  const same = new Set(againstMove(before, best).map(({ kind }) => kind));
  // A pawn is not what is wrong where the line moves one as well.
  if (best.piece === 'p') same.add('pawn-instead');
  const isSameReply = line[0]?.san === expected[0]?.san;
  const inReply = isSameReply ? [] : againstReply(move, line);
  const byKind = new Map(
    [...inReply, ...againstMove(before, move).filter(({ kind }) => !same.has(kind))].map((why) => [
      why.kind,
      why,
    ]),
  );
  if (best.captured && !move.isCapture) {
    const what = [{ piece: best.captured, square: best.to }];
    if (last?.captured && last.to === best.to) {
      byKind.set('no-recapture', {
        kind: 'no-recapture',
        what: [{ piece: last.captured, square: last.to }],
      });
    } else byKind.set('passes-by', { kind: 'passes-by', what });
  }
  if (best.isCastle && !byKind.has('king-walks')) byKind.set('king-stays', { kind: 'king-stays' });
  for (const kind of ORDER) {
    const why = byKind.get(kind);
    if (why) return why;
  }
  return null;
}

const ORDER: Why['kind'][] = [
  'king-walks',
  'no-recapture',
  'hits-queen',
  'hits',
  'hits-other',
  'pins',
  'early-queen',
  'rook-leaves',
  'takes',
  'opens-king',
  'blocks-pawn',
  'blocks-bishop',
  'back-home',
  'same-piece',
  'edge-knight',
  'edge-pawn',
  'shield',
  'g-pawn',
  'passes-by',
  'check',
  'swaps',
  'king-stays',
  'castles',
  'centre',
  'develops',
  'pawn-instead',
];
