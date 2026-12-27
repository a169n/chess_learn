// What the best move does and the played move does not: the reason that is left where
// nothing is wrong with the played move itself, and a hint for the learner who looks for
// the better one. Every deed follows from the rules of chess and the position; the engine's
// line is asked where a piece is said to be safe. A deed never names the move.
import { PIECE_VALUE, applyMove, attackers, pieceAt, positionStatus } from '@/chess';
import type { MoveResult } from '@/chess';
import {
  asIfToMove,
  attacks,
  distance,
  fileState,
  isEndgame,
  isLegal,
  isMinorHome,
  isPassed,
  other,
  piecesOf,
  pinnedBy,
  rankFor,
  reach,
  threatTo,
  type Standing,
} from './board';
import { givenUp, untilQuiet } from './lines';
import type { Deed } from './types';

/** After this move of the game a pawn in the centre is no longer an aim of its own. */
const LAST_CENTRE_MOVE = 15;

/** So many more squares are worth a word. */
const MORE_SQUARES = 3;

const CENTRE = ['d4', 'e4', 'd5', 'e5'];
const fromCentre = (square: string) => Math.min(...CENTRE.map((c) => distance(c, square)));

/** Two deeds of the same kind and about the same piece are the same deed. */
function keyOf(deed: Deed): string {
  switch (deed.kind) {
    case 'saves':
    case 'takes':
    case 'pins':
    case 'opens-way':
    case 'controls':
    case 'nears-pawn':
      return `${deed.kind} ${deed.square}`;
    case 'trades':
      return `${deed.kind} ${deed.own} ${deed.piece}`;
    case 'attacks':
      return `${deed.kind} ${deed.targets.map(({ square }) => square).join(' ')}`;
    case 'answers-check':
      return `${deed.kind} ${deed.how}`;
    case 'frees':
      return `${deed.kind} ${deed.piece}`;
    default:
      return deed.kind;
  }
}

/** Whether the piece that begins a line is taken within so many plies, before it takes one. */
function isTaken(line: MoveResult[], plies: number): boolean {
  let at = line[0].to;
  for (const move of line.slice(1, plies)) {
    if (move.color !== line[0].color && move.to === at) return true;
    if (move.from === at) {
      if (move.isCapture) return false;
      at = move.to;
    }
  }
  return false;
}

/** The piece in danger that is worth most and that the move brings out of it. */
function saved(
  fen: string,
  move: MoveResult,
  line: MoveResult[],
): Extract<Deed, { kind: 'saves' }> | null {
  if (line.length < 4) return null;
  const lost = givenUp(untilQuiet(line, 4), move.color);
  const rescued = piecesOf(fen)
    .filter(({ color, type }) => color === move.color && type !== 'k')
    .sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type])
    .find(({ square, type }) => {
      const now = square === move.from ? move.to : square;
      if (square === move.from && (move.isCapture || type === 'p')) return false;
      // After a check the opponent has no time to take anything else, but only for a move.
      if (square !== move.from && move.isCheck) return false;
      const threat = threatTo(fen, square);
      if (threat < 1 || threatTo(move.fen, now) >= 1) return false;
      // What the line gives up all the same is not saved. A piece that has gone to safety is,
      // even if something cheaper falls elsewhere.
      return lost < 1 || (square === move.from && lost < threat && !isTaken(line, 4));
    });
  if (!rescued) return null;
  const { type: piece, square } = rescued;
  if (square === move.from) return { kind: 'saves', piece, square, how: 'moves' };
  // With nobody left who attacks it, it is not a defender that saves it.
  const defends =
    attacks(move.fen, move.to, square) &&
    !attacks(fen, move.from, square) &&
    attackers(move.fen, square, other(move.color)).length > 0;
  return { kind: 'saves', piece, square, how: defends ? 'defends' : 'other' };
}

/** What a capture is: a trade, an answer to a capture, or a piece taken. */
function captured(move: MoveResult, line: MoveResult[], previous?: MoveResult): Deed[] {
  if (!move.captured) return [];
  if (previous?.isCapture && previous.to === move.to) {
    return [{ kind: 'takes-back', square: move.to }];
  }
  const reply = line[1];
  const sameWorth = PIECE_VALUE[move.piece] === PIECE_VALUE[move.captured];
  if (reply?.isCapture && reply.to === move.to && sameWorth && move.piece !== 'p') {
    return [{ kind: 'trades', own: move.piece, piece: move.captured }];
  }
  return [{ kind: 'takes', piece: move.captured, square: move.to }];
}

/** The pieces the move attacks so that the next move could take them with gain. */
function attacked(fen: string, move: MoveResult, line: MoveResult[]): Deed[] {
  if (line[1]?.isCapture && line[1].to === move.to) return [];
  const mine = PIECE_VALUE[move.piece];
  const isTarget = ({ square, type, color }: Standing) => {
    if (color === move.color || type === 'k') return false;
    if (!attacks(move.fen, move.to, square) || attacks(fen, move.from, square)) return false;
    if (threatTo(fen, square) >= 1) return false;
    if (!move.isCheck) return threatTo(move.fen, square) >= 1;
    // With a check nobody can pass: what costs more, or stands alone, can be won.
    const isAlone = !piecesOf(move.fen).some(
      (piece) => piece.color === color && attacks(move.fen, piece.square, square),
    );
    return isAlone || (move.piece !== 'k' && PIECE_VALUE[type] > mine);
  };
  const targets = piecesOf(move.fen)
    .filter(isTarget)
    .sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type])
    .slice(0, 2)
    .map(({ type, square }) => ({ piece: type, square }));
  return targets.length > 0 ? [{ kind: 'attacks', targets }] : [];
}

/** What a move of the king does when it is no longer in danger in the open. */
function kingWalk(fen: string, move: MoveResult): Deed[] {
  if (move.piece !== 'k' || move.isCastle || !isEndgame(fen)) return [];
  const deeds: Deed[] = [];
  const [pawn] = piecesOf(move.fen)
    .filter((piece) => isPassed(move.fen, piece))
    // A pawn of the opponent's has to be stopped: that comes before helping one's own. The
    // one that is nearest to its last rank matters most.
    .sort(
      (a, b) =>
        Number(a.color === move.color) - Number(b.color === move.color) ||
        rankFor(b.square, b.color) - rankFor(a.square, a.color),
    );
  if (pawn && distance(pawn.square, move.to) < distance(pawn.square, move.from)) {
    deeds.push({ kind: 'nears-pawn', square: pawn.square });
  }
  if (fromCentre(move.to) < fromCentre(move.from)) deeds.push({ kind: 'king-to-centre' });
  return deeds;
}

/** What makes the pieces of the mover better placed. */
function placed(fen: string, move: MoveResult): Deed[] {
  const { piece, color, from, to } = move;
  const deeds: Deed[] = [];
  if (isMinorHome(color, from, piece) && !move.isCapture) deeds.push({ kind: 'develops' });
  if (piece === 'p') {
    const isEarly = Number(fen.split(' ')[5]) <= LAST_CENTRE_MOVE;
    if (isEarly && !move.isCapture && CENTRE.includes(to)) deeds.push({ kind: 'centre' });
    if (isEarly && !move.isCapture && !CENTRE.includes(to)) {
      // One file off the centre, so that it is one square there that the pawn controls.
      const square = CENTRE.find((centre) => attacks(move.fen, to, centre));
      const isHeld = square !== undefined && pieceAt(move.fen, square)?.color === other(color);
      if (square && !isHeld) deeds.push({ kind: 'controls', square });
    }
    if (!move.promotion && isPassed(move.fen, { square: to, type: 'p', color })) {
      deeds.push({ kind: 'pushes-passed', square: to });
    }
  }
  if (piece === 'r') {
    const state = fileState(move.fen, to, color);
    if (state !== 'closed' && from[0] !== to[0] && fileState(fen, from, color) === 'closed') {
      deeds.push({ kind: 'rook-to-file', isOpen: state === 'open' });
    }
  }
  const freed = piecesOf(fen)
    .filter(({ square, type, color: side }) => {
      if (side !== color || square === from || !'brq'.includes(type)) return false;
      const before = reach(fen, square);
      return before <= 1 && reach(move.fen, square) - before >= MORE_SQUARES;
    })
    .sort((a, b) => reach(move.fen, b.square) - reach(move.fen, a.square))[0];
  if (freed) deeds.push({ kind: 'opens-way', piece: freed.type, square: freed.square });
  return deeds;
}

/** Everything that can be said for a move, what matters most first. */
function doneBy(fen: string, line: MoveResult[], previous?: MoveResult): Deed[] {
  const [move] = line;
  if (move.isCastle) return [{ kind: 'castles' }];
  const deeds: Deed[] = captured(move, line, previous);
  const rescue = saved(fen, move, line);
  if (rescue) {
    // A piece that is taken goes before one that is saved, unless that one is worth more.
    const isFirst = !move.captured || PIECE_VALUE[move.captured] < PIECE_VALUE[rescue.piece];
    deeds.splice(isFirst ? 0 : deeds.length, 0, rescue);
  }
  deeds.push(...attacked(fen, move, line));

  const pinned = pinnedBy(move.fen, move.to);
  if (pinned && pinned.type !== 'p' && !(line[1]?.isCapture && line[1].to === move.to)) {
    const wasPinned = pinnedBy(fen, move.from)?.square === pinned.square;
    if (!wasPinned) deeds.push({ kind: 'pins', piece: pinned.type, square: pinned.square });
  }
  if (positionStatus(fen).inCheck && !move.isCapture) {
    deeds.push({ kind: 'answers-check', how: move.piece === 'k' ? 'king' : 'cover' });
  }
  deeds.push(...placed(fen, move), ...kingWalk(fen, move));
  if (move.isCheck) deeds.push({ kind: 'checks' });

  if ('nbrq'.includes(move.piece) && !move.isCapture && threatTo(move.fen, move.to) < 1) {
    const [from, to] = [reach(fen, move.from), reach(move.fen, move.to)];
    if (to - from >= MORE_SQUARES) deeds.push({ kind: 'frees', piece: move.piece, from, to });
  }
  return deeds;
}

/** Deeds that say much the same as another one that stands before them. */
const COVERED_BY: Partial<Record<Deed['kind'], Deed['kind'][]>> = {
  frees: ['develops', 'saves', 'rook-to-file'],
  'king-to-centre': ['nears-pawn', 'answers-check'],
  'nears-pawn': ['answers-check'],
  checks: ['answers-check'],
  controls: ['develops', 'opens-way'],
};

/** Where the passed pawn stood that this move pushes on; null when it is no such move. */
const passedPawnMoved = ({ fen, piece, from, to, color, isCapture, promotion }: MoveResult) =>
  piece === 'p' && !isCapture && !promotion && isPassed(fen, { square: to, type: 'p', color })
    ? from
    : null;

/** What the best move does about the capture or the check that answers the played move. */
function keptFrom(fen: string, expected: MoveResult[], reply: MoveResult): Deed | null {
  const [best] = expected;
  if (reply.to === best.to || !(reply.isCapture || reply.isCheck)) return null;
  // Possible already before the move, so that the best move takes it away.
  const before = applyMove(asIfToMove(fen, reply.color), reply.uci);
  if (before?.san !== reply.san || isLegal(best.fen, reply.uci)) return null;
  if (!reply.isCapture || reply.to !== best.from) return { kind: 'prevents', san: reply.san };
  // What would be taken is the piece or the pawn that moves: that is all there is to it.
  const isSafe = threatTo(best.fen, best.to) < 1 && !isTaken(expected, 4);
  return isSafe ? { kind: 'saves', piece: best.piece, square: best.from, how: 'moves' } : null;
}

/**
 * What the best move does and the played one does not, most important first, at most two.
 * `expected` is the engine's line from the position, `played` the played move with the
 * engine's line behind it, `previous` the opponent's move before.
 */
export function deedsOf(
  fen: string,
  expected: MoveResult[],
  played: MoveResult[],
  previous?: MoveResult,
): Deed[] {
  const [best] = expected;
  const [move, reply] = played;
  if (best.to === move.to && best.from === move.from) {
    return best.promotion ? [{ kind: 'other-promotion', piece: best.promotion }] : [];
  }
  if (best.captured && move.captured && best.to === move.to) {
    const isOtherKind = best.piece !== move.piece;
    return [{ kind: 'other-taker', piece: best.piece, isOtherKind }];
  }
  const alsoDone = new Set(doneBy(fen, played, previous).map(keyOf));
  const deeds = doneBy(fen, expected, previous).filter((deed) => !alsoDone.has(keyOf(deed)));
  const said = deeds.filter(
    ({ kind }) => !COVERED_BY[kind]?.some((by) => deeds.some((deed) => deed.kind === by)),
  );
  const ahead = reply && passedPawnMoved(reply);
  // A pawn that goes on in the line all the same, perhaps by taking the piece, is not stopped.
  const goesOn = expected.some(({ from, color }) => from === ahead && color !== best.color);
  if (ahead && !goesOn && attackers(best.fen, reply.to, best.color).includes(best.to)) {
    if (!attacks(fen, best.from, reply.to)) said.unshift({ kind: 'stops-pawn', square: ahead });
  }
  if (said.length === 0 && reply) {
    const instead = keptFrom(fen, expected, reply);
    if (instead) said.push(instead);
  }
  return said.slice(0, 2);
}
