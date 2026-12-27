// What the best move does and the played move does not: the reason that is left where
// nothing is wrong with the played move itself, and a hint for the learner who looks for
// the better one. Every deed follows from the rules of chess and the position; the engine's
// line is asked where a piece is said to be safe. A deed never names the move.
//
// `playedDeeds` says the same of a move that was played and was good, and `laterDeed` of what a
// line does some moves on, where the first move by itself says little.
import { PIECE_VALUE, applyMove, attackers, kingSquare, pieceAt, positionStatus } from '@/chess';
import type { MoveResult } from '@/chess';
import {
  asIfToMove,
  attacks,
  between,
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
import type { Deed, Later } from './types';

/** After this move of the game a pawn in the centre is no longer an aim of its own. */
const LAST_CENTRE_MOVE = 15;

/** Who has won so much, in pawns, has won something and not only traded. */
const WON = 2;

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
    case 'promotes':
      return `${deed.kind} ${deed.piece}`;
    case 'guards':
    case 'presses':
      return `${deed.kind} ${deed.square}`;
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
  // So much more than the opponent has just taken there that it is no answer but a win.
  const lead =
    PIECE_VALUE[move.captured] - (previous?.captured ? PIECE_VALUE[previous.captured] : 0);
  if (previous?.isCapture && previous.to === move.to && lead < WON) {
    return [{ kind: 'takes-back', square: move.to }];
  }
  const reply = line[1];
  const sameWorth = PIECE_VALUE[move.piece] === PIECE_VALUE[move.captured];
  if (reply?.isCapture && reply.to === move.to && sameWorth && move.piece !== 'p') {
    return [{ kind: 'trades', own: move.piece, piece: move.captured }];
  }
  const deed = { kind: 'takes', piece: move.captured, square: move.to } as const;
  // What it was given for counts, too: a rook that has just taken a knight is not free.
  const isAnswer = previous?.isCapture === true && previous.to === move.to;
  const isWon =
    (isAnswer ? lead : PIECE_VALUE[move.captured]) >= 3 &&
    givenUp(untilQuiet(line, 2), move.color) <= -WON;
  return [isWon ? { ...deed, isWon } : deed];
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
function placed(fen: string, move: MoveResult, reply?: MoveResult): Deed[] {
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
    // A pawn that takes has done something else, and one that is taken goes nowhere.
    const goesOn = !move.promotion && !move.isCapture && !(reply?.isCapture && reply.to === to);
    if (goesOn && isPassed(move.fen, { square: to, type: 'p', color })) {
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
  const [capture] = deeds;
  const rescue = saved(fen, move, line);
  if (rescue) {
    // A piece that is won goes before one that is saved, a pawn only before another pawn.
    const isWon = capture?.kind === 'takes' && capture.isWon;
    const isFirst =
      !move.captured || (!isWon && PIECE_VALUE[move.captured] < PIECE_VALUE[rescue.piece]);
    deeds.splice(isFirst ? 0 : deeds.length, 0, rescue);
  }
  if (move.promotion) deeds.unshift({ kind: 'promotes', piece: move.promotion });
  // Beside a new queen a pawn that it attacks is not worth a word.
  deeds.push(
    ...attacked(fen, move, line).filter(
      (deed) => !move.promotion || (deed.kind === 'attacks' && deed.targets[0].piece !== 'p'),
    ),
  );

  const pinned = pinnedBy(move.fen, move.to);
  if (pinned && pinned.type !== 'p' && !(line[1]?.isCapture && line[1].to === move.to)) {
    const wasPinned = pinnedBy(fen, move.from)?.square === pinned.square;
    if (!wasPinned) deeds.push({ kind: 'pins', piece: pinned.type, square: pinned.square });
  }
  if (positionStatus(fen).inCheck && !move.isCapture) {
    deeds.push({ kind: 'answers-check', how: move.piece === 'k' ? 'king' : 'cover' });
  }
  deeds.push(...placed(fen, move, line[1]), ...kingWalk(fen, move));
  if (move.isCheck) deeds.push({ kind: 'checks' });

  if ('nbrq'.includes(move.piece) && !move.isCapture && threatTo(move.fen, move.to) < 1) {
    const [from, to] = [reach(fen, move.from), reach(move.fen, move.to)];
    if (to - from >= MORE_SQUARES) deeds.push({ kind: 'frees', piece: move.piece, from, to });
  }
  return deeds;
}

/** Whether a line begins with a move that attacks or pins something, or brings a pawn on. */
export const doesSomething = (fen: string, line: MoveResult[], previous?: MoveResult): boolean =>
  doneBy(fen, line, previous).some(({ kind }) =>
    ['attacks', 'pins', 'promotes', 'pushes-passed'].includes(kind),
  );

/** Deeds that say much the same as another one that stands before them. */
const COVERED_BY: Partial<Record<Deed['kind'], Deed['kind'][]>> = {
  frees: ['develops', 'saves', 'rook-to-file'],
  'king-to-centre': ['nears-pawn', 'answers-check'],
  'nears-pawn': ['answers-check'],
  checks: ['answers-check'],
  controls: ['develops', 'opens-way'],
};

/** Leaves out what another deed among them says already. */
const withoutCovered = (deeds: Deed[]) =>
  deeds.filter(
    ({ kind }) => !COVERED_BY[kind]?.some((by) => deeds.some((deed) => deed.kind === by)),
  );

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
  const said = withoutCovered(deeds);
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

/** The rooks of a side on one rank with nothing between them. */
function hasConnectedRooks(fen: string, color: MoveResult['color']): boolean {
  const rooks = piecesOf(fen).filter((piece) => piece.type === 'r' && piece.color === color);
  if (rooks.length !== 2 || rooks[0].square[1] !== rooks[1].square[1]) return false;
  return between(rooks[0].square, rooks[1].square)?.every((at) => !pieceAt(fen, at)) ?? false;
}

/** The king stands on its first rank and its own pieces take every square before it. */
function isShutIn(fen: string, color: MoveResult['color']): boolean {
  const king = kingSquare(fen, color);
  if (!king || rankFor(king, color) !== 1) return false;
  const rank = color === 'w' ? 2 : 7;
  return [-1, 0, 1]
    .map((step) => String.fromCharCode(king.charCodeAt(0) + step))
    .filter((file) => file >= 'a' && file <= 'h')
    .every((file) => pieceAt(fen, `${file}${rank}`)?.color === color);
}

/** What a quiet move does: too little to be a reason, enough to say what it is for. */
function quietDeeds(fen: string, move: MoveResult): Deed[] {
  const { color, from, to } = move;
  const deeds: Deed[] = [];
  if (move.piece === 'p' && isShutIn(fen, color) && !isShutIn(move.fen, color)) {
    deeds.push({ kind: 'gives-air' });
  }
  if (!hasConnectedRooks(fen, color) && hasConnectedRooks(move.fen, color)) {
    if (rankFor(to, color) <= 2 || move.piece !== 'r') deeds.push({ kind: 'connects-rooks' });
  }
  const byWorth = piecesOf(move.fen)
    .filter(({ square, type }) => square !== to && type !== 'k')
    .sort((a, b) => PIECE_VALUE[b.type] - PIECE_VALUE[a.type]);
  const target = byWorth.find(
    ({ square, color: side }) =>
      side !== color && attacks(move.fen, to, square) && !attacks(fen, from, square),
  );
  if (target) {
    const deed = { kind: 'presses', piece: target.type, square: target.square } as const;
    const isLoose = attackers(move.fen, target.square, other(color)).length === 0;
    deeds.push(isLoose ? { ...deed, isLoose } : deed);
  }
  const ward = byWorth.find(
    ({ square, color: side }) =>
      side === color &&
      attacks(move.fen, to, square) &&
      attackers(fen, square, color).length === 0 &&
      pieceAt(fen, square)?.color === color,
  );
  if (ward) {
    const deed = { kind: 'guards', piece: ward.type, square: ward.square } as const;
    const wasAttacked = attackers(fen, ward.square, other(color)).length > 0;
    deeds.push(wasAttacked ? { ...deed, wasAttacked } : deed);
  }
  return deeds;
}

/**
 * What a move that was played does, most important first, at most two. `line` begins with it
 * and goes on with the engine's line.
 */
export function playedDeeds(fen: string, line: MoveResult[], previous?: MoveResult): Deed[] {
  const [move] = line;
  const deeds = withoutCovered(doneBy(fen, line, previous));
  if (deeds.length < 2 && !isTaken(line, 2)) {
    const isKnown = (square: string) =>
      deeds.some((deed) => deed.kind === 'attacks' && deed.targets[0].square === square);
    deeds.push(
      ...quietDeeds(fen, move).filter((deed) => deed.kind !== 'presses' || !isKnown(deed.square)),
    );
  }
  return deeds.slice(0, 2);
}

/** What is worth telling of a move that only comes later in a line. */
const LATER: Deed['kind'][] = [
  'promotes',
  'castles',
  'develops',
  'attacks',
  'trades',
  'rook-to-file',
  'pushes-passed',
  'nears-pawn',
  'king-to-centre',
  'opens-way',
  'centre',
];

/** The places of a line where the side that begins it moves for the second and the third time. */
const LATER_PLACES = [2, 4];

/** Whether a line comes to a move only later: that move was right, and too early. */
export const comesLater = (line: MoveResult[], move: MoveResult) =>
  line[0]?.uci !== move.uci && LATER_PLACES.some((at) => line[at]?.uci === move.uci);

const plain = (san: string) => san.replace(/[+#]/g, '');

/**
 * Whether what is said of a later move of a line can be seen on the board after its first
 * move: the move is possible there, and takes, attacks or helps what stands there already.
 */
function isReady(first: MoveResult, before: string, move: MoveResult, deed: Deed): boolean {
  // Who is in check cannot let a move pass.
  if (first.isCheck) return false;
  const now = applyMove(asIfToMove(first.fen, first.color), move.uci);
  if (!now || plain(now.san) !== plain(move.san) || now.captured !== move.captured) return false;
  const named =
    deed.kind === 'attacks'
      ? deed.targets.map(({ square }) => square)
      : 'square' in deed && deed.square !== move.to
        ? [deed.square]
        : [];
  return named.every((square) => {
    const [seen, meant] = [pieceAt(first.fen, square), pieceAt(before, square)];
    return seen?.type === meant?.type && seen?.color === meant?.color;
  });
}

/**
 * What the side that begins a line does in it with its next move or the one behind it.
 * `instead` is the line of the game: what is done there as well is left out. Of a move that was
 * played (`isPlayed`) only the next one counts.
 */
export function laterDeed(
  line: MoveResult[],
  { instead = [], isPlayed = false }: { instead?: MoveResult[]; isPlayed?: boolean } = {},
): Later | null {
  const deedsAt = (moves: MoveResult[], at: number) =>
    moves[at] ? doneBy(moves[at - 1].fen, moves.slice(at), moves[at - 1]) : [];
  const alsoDone = new Set(LATER_PLACES.flatMap((at) => deedsAt(instead, at)).map(keyOf));
  for (const at of isPlayed ? [2] : LATER_PLACES) {
    if (!line[at] || line[at].uci === instead[0]?.uci) continue;
    const deed = withoutCovered(deedsAt(line, at)).find(
      (each) => LATER.includes(each.kind) && !alsoDone.has(keyOf(each)),
    );
    if (!deed) continue;
    // One target is enough of something that is still to come.
    const told = deed.kind === 'attacks' ? { ...deed, targets: deed.targets.slice(0, 1) } : deed;
    const isSoon = at === 2;
    const canBeSeen = isReady(line[0], line[at - 1].fen, line[at], told);
    // Two answers of the opponent would be too much to imagine, and two moves of one name
    // cannot be told apart.
    if (!canBeSeen && (!isSoon || plain(line[1].san) === plain(line[at].san))) continue;
    return { san: line[at].san, deed: told, isSoon, reply: canBeSeen ? null : line[1].san };
  }
  return null;
}
