// What can be said for certain about a move that was not the best one. Every fact is read
// from the engine's lines before and after the move; what they do not confirm is not said.
import { PIECE_VALUE, attackers, materialBalance, pieceAt, positionStatus } from '@/chess';
import type { MoveResult, PieceSymbol, Square } from '@/chess';
import { attacks, canSave, isLegal, piecesOf, threatTo } from './board';
import { habitOf } from './habits';
import { READ_PLIES, bestLine, givenUp, untilQuiet } from './lines';
import { whiteWinAt } from './positions';
import type { Deed, Fact, PositionEval } from './types';

/** Differences in material below this are not worth a sentence, in pawns. */
const WORTH_NAMING = 2;

/** How far two lines are compared, in plies. Even, so that a capture can be answered. */
const COMPARED_PLIES = 4;

/** A pawn alone is named when it is still gone after so many plies: pawns are often won back. */
const PAWN_PLIES = 6;

/** Where a gain of the first four plies is looked at again. */
const LONGER_PLIES = [6, 8];

/** A pawn that becomes a queen later than this may still be stopped. */
const QUEENING_PLIES = 7;

/** How far into a line a loss or a win is looked for, and how much more of it must be known. */
const LATER_PLIES = 6;
const KNOWN_BEHIND = 2;

/** A mate from the mover's side: more than 0 when the mover gives it. null without a mate. */
export function mateFor(move: MoveResult, evaluation: PositionEval): number | null {
  const score = evaluation.lines[0]?.score;
  if (score?.type !== 'mate') return null;
  return move.color === 'w' ? score.value : -score.value;
}

const isOver = (fen: string) => {
  const { isCheckmate, isStalemate, isInsufficientMaterial } = positionStatus(fen);
  return isCheckmate || isStalemate || isInsufficientMaterial;
};

/** Whether a line goes on for so many plies, or to the end of the game. */
const reaches = (line: MoveResult[], plies: number) =>
  line.length >= plies || (line.length > 0 && isOver(line[line.length - 1].fen));

/** Why the piece on a square could be taken: it was in danger already, or its defender left. */
function whyLost(fenBefore: string, move: MoveResult, square: Square): 'attacked' | 'left' | null {
  if (square === move.to) return null;
  if (threatTo(fenBefore, square) >= 1) return 'attacked';
  return attacks(fenBefore, move.from, square) && !attacks(move.fen, move.to, square)
    ? 'left'
    : null;
}

/** Whether the piece that gives this move attacks the king and another piece, or two pieces. */
function isFork(reply: MoveResult, taken: Square): boolean {
  const targets = piecesOf(reply.fen).filter(
    ({ square, type, color }) =>
      color !== reply.color &&
      attacks(reply.fen, reply.to, square) &&
      (type === 'k' ||
        square === taken ||
        (PIECE_VALUE[type] >= 3 && threatTo(reply.fen, square) >= 1)),
  );
  return targets.length >= 2 && targets.some(({ square }) => square === taken);
}

/** A move that loses so much, in points of winning chances, has a reason that is in its line. */
const COSTLY = 20;

/** How many points of the mover's winning chances are gone after the move. */
function costIn(move: MoveResult, before: PositionEval, after: PositionEval): number {
  const lost = whiteWinAt(before) - whiteWinAt(after);
  return move.color === 'w' ? lost : -lost;
}

/**
 * Whether the capture at a place in a line could not be avoided by a plain move just before.
 * Otherwise the piece is given up, or goes to its end by itself: then it is not won. Where
 * the game turns on it (`isCostly`), a piece that stays where it is has no way out that is
 * any better, even if one can be seen.
 */
function isForced(line: MoveResult[], at: number, fenBefore: string, isCostly: boolean): boolean {
  const { to, isEnPassant } = line[at];
  const [earlier, answer] = [line[at - 2], line[at - 1]];
  // The end of a row of captures on one square.
  const isRow = answer?.to === to && earlier?.isCapture && earlier.to === to;
  if (!answer || isEnPassant || isRow || (isCostly && answer.to !== to)) return true;
  return !canSave(earlier?.fen ?? fenBefore, answer.to === to ? answer.from : to);
}

/** The captures on one square that a line begins with. */
function rowOf(line: MoveResult[]): MoveResult[] {
  const end = line.findIndex((move) => !move.isCapture || move.to !== line[0].to);
  return end === -1 ? line : line.slice(0, end);
}

/**
 * What the opponent takes with the first or the second reply and keeps, by the engine's line.
 * `orWonBack`: a piece that falls with the second one is told even if it is not kept.
 */
function lostPiece(
  fenBefore: string,
  move: MoveResult,
  best: MoveResult[],
  after: PositionEval,
  isCostly: boolean,
  orWonBack = false,
): Fact | null {
  const line = bestLine(after, READ_PLIES);
  const [reply, , second] = line;
  // The line has to show the mover's answer, unless there can be none.
  if (!reply || !reaches(line, 2)) return null;
  // Counted from before the move, so that a piece taken by the move itself is a trade.
  const lostAfter = (plies: number) => givenUp([move, ...untilQuiet(line, plies)], move.color);
  // Nor is it lost where the line shows it won back later.
  const isLasting = LONGER_PLIES.every((plies) => line.length < plies || lostAfter(plies) >= 1);

  /** The piece that falls with the second reply. */
  const lostNext = (): Fact | null => {
    if (!second?.captured || PIECE_VALUE[second.captured] < 3) return null;
    if (!reaches(line, COMPARED_PLIES)) return null;
    const { captured: piece, to: square } = second;
    const lost = lostAfter(COMPARED_PLIES);
    // Taken back at once it is a trade, whatever else is lost around it.
    const isTrade = givenUp([move, ...line.slice(0, COMPARED_PLIES)], move.color) < WORTH_NAMING;
    if (lost < WORTH_NAMING || isTrade || !(isLasting || orWonBack)) return null;

    const expected = untilQuiet(best, COMPARED_PLIES);
    const taken = expected.filter(({ color, captured }) => captured && color !== move.color);
    // It stood there in danger before the move, and the best move would have changed that.
    const wasInDanger =
      ![move.to, line[1].to].includes(square) &&
      threatTo(fenBefore, square) >= WORTH_NAMING &&
      !taken.some(({ to }) => to === square);
    // What is lost in the best line as well is not the fault of this move. A piece that was
    // in danger is, where the best line loses only cheaper ones.
    const isNew = lost - Math.max(0, givenUp(expected, move.color)) >= WORTH_NAMING;
    const isDearest = taken.every(({ captured }) => PIECE_VALUE[captured!] < PIECE_VALUE[piece]);
    if (!isNew && !(wasInDanger && isDearest)) return null;
    if (!wasInDanger && !isForced(line, 2, move.fen, isCostly)) return null;

    const fact: Fact = { kind: 'loses-next', piece, after: reply.san, then: second.san };
    if (wasInDanger) return { ...fact, attackedOn: square };
    return second.from === reply.to && isFork(reply, square) ? { ...fact, isFork: true } : fact;
  };

  if (!reply.captured) return lostNext();
  if (reply.captured === 'p') {
    // A piece that falls behind the pawn is what there is to say.
    const next = lostNext();
    if (next) return next;
    if (!reaches(line, PAWN_PLIES)) return null;
    if (Math.min(...[2, 4, PAWN_PLIES].map(lostAfter)) < 1) return null;
  } else {
    // The mover may win the piece back with the answer to the capture or with the move after it.
    const isLost = Math.min(...[2, COMPARED_PLIES].map(lostAfter)) >= WORTH_NAMING && isLasting;
    if (!isLost) return lostNext();
    // Of a piece that is taken back at once it is not said that it is lost: something else is.
    if (givenUp(rowOf(line), move.color) < WORTH_NAMING) {
      return lostNext() ?? { kind: 'loses-material', piece: null, after: reply.san };
    }
  }
  const why = reply.isEnPassant ? null : whyLost(fenBefore, move, reply.to);
  if (attackers(move.fen, reply.to, move.color).length === 0) {
    const fact: Fact = {
      kind: 'hangs-piece',
      piece: reply.captured,
      square: reply.to,
      capturedBy: reply.san,
    };
    return why ? { ...fact, why } : fact;
  }
  const fact: Fact = { kind: 'loses-material', piece: reply.captured, after: reply.san };
  if (why === 'attacked') return { ...fact, attackedOn: reply.to };
  const by = reply.to === move.to ? cheaperTakers(move, reply) : [];
  return by.length > 0 ? { ...fact, on: move.to, by } : fact;
}

/**
 * The kinds of pieces that take the piece which has just moved and are worth less than it, the
 * one that does it in the line first. None where the move has taken more than a pawn itself:
 * then it was an exchange.
 */
function cheaperTakers(move: MoveResult, reply: MoveResult): PieceSymbol[] {
  if (move.captured && move.captured !== 'p') return [];
  const isCheaper = (type: PieceSymbol) =>
    type !== 'k' && PIECE_VALUE[type] < PIECE_VALUE[move.piece];
  if (!isCheaper(reply.piece)) return [];
  const others = attackers(move.fen, move.to, reply.color).flatMap((from) => {
    const type = pieceAt(move.fen, from)?.type;
    return type && isCheaper(type) && isLegal(move.fen, from + move.to) ? [type] : [];
  });
  return [...new Set([reply.piece, ...others])];
}

/** What a side wins with the move at a place in a line; no `piece`: it is no piece's worth. */
interface Gain {
  at: number;
  amount: number;
  piece: PieceSymbol | null;
}

/**
 * The first capture in a line that brings a lasting gain: at least a pawn, still there after
 * the other side's answer and at every quiet place to the end of what is known of the line.
 * Where it is only a pawn and a piece falls behind it, it is that piece. `gain` counts for
 * the moves up to a place. null when there is none, or when the line ends too early to say.
 */
function lastingGain(
  line: MoveResult[],
  fenBefore: string,
  winner: MoveResult['color'],
  isCostly: boolean,
  gain: (moves: MoveResult[]) => number,
): Gain | null {
  let pawn: Gain | null = null;
  for (let at = 0; at < Math.min(LATER_PLIES, line.length); at++) {
    if (line[at].color !== winner || !line[at].captured) continue;
    const quiet = untilQuiet(line, at + 1).length;
    if (!reaches(line, quiet + KNOWN_BEHIND)) return pawn;
    const later = [];
    for (let end = quiet; end <= line.length; end++) {
      // In the middle of a row of captures the count says nothing.
      if (untilQuiet(line, end).length === end) later.push(gain(line.slice(0, end)));
    }
    const amount = Math.min(...later);
    // A capture that is answered with another is a trade: what wins comes after it.
    if (amount < WORTH_NAMING && !reaches(line, PAWN_PLIES)) return pawn;
    if (amount < 1 || gain(line.slice(0, at + 2)) < amount) continue;
    if (pawn && amount < pawn.amount + WORTH_NAMING) continue;
    if (!isForced(line, at, fenBefore, isCostly)) return pawn;
    const captured = line[at].captured!;
    const worth = PIECE_VALUE[captured];
    const byIt: number = amount - (pawn?.amount ?? 0);
    // A piece may cost a pawn and is still won. A pawn is one pawn.
    const isPiece = byIt <= worth && byIt >= (captured === 'p' ? 1 : worth - 1);
    const found: Gain = { at, amount, piece: isPiece ? captured : null };
    if (pawn || found.piece !== 'p') return found;
    pawn = found;
  }
  return pawn;
}

/** What is lost later in the line than `lostPiece` looks, and would not be in the best line. */
function lostLater(move: MoveResult, best: MoveResult[], after: PositionEval, isCostly: boolean) {
  const line = bestLine(after, READ_PLIES);
  const found = lastingGain(line, move.fen, line[0]?.color, isCostly, (moves) =>
    givenUp([move, ...moves], move.color),
  );
  if (!found) return null;
  const anyway = Math.max(0, givenUp(untilQuiet(best, LATER_PLIES), move.color));
  if (found.amount - anyway < 1) return null;
  const n = found.at / 2 + 1;
  const sans = line.slice(0, found.at + 1).map(({ san }) => san);
  const fact: Fact = { kind: 'loses-later', piece: found.piece, n, line: sans };
  return { fact, amount: found.amount };
}

/** What the best line wins later than `missedPiece` looks, and the played one does not. */
function missedLater(
  fenBefore: string,
  best: MoveResult[],
  played: MoveResult[],
  isCostly: boolean,
) {
  const { color } = best[0];
  const found = lastingGain(best, fenBefore, color, isCostly, (moves) => -givenUp(moves, color));
  if (!found || !reaches(played, PAWN_PLIES)) return null;
  if (played[0].isCapture && played[0].to === best[found.at].to) return null;
  // A pawn that would be won some moves later often is not, when the engine looks deeper.
  if (found.at > 0 && found.amount < WORTH_NAMING) return null;
  const inGame = Math.max(0, -givenUp(untilQuiet(played, LATER_PLIES), color));
  if (found.amount - inGame < 1) return null;
  const n = found.at / 2 + 1;
  const fact: Fact = { kind: 'missed-later', piece: found.piece, n, san: best[0].san };
  return { fact, amount: found.amount };
}

/** Where the pawn stands, before the line, that becomes a queen in it and is not taken at once. */
function queening(line: MoveResult[], color: MoveResult['color']): Square | null {
  const at = line
    .slice(0, QUEENING_PLIES)
    .findIndex((move) => move.color === color && move.promotion === 'q');
  if (at === -1) return null;
  const answer = line[at + 1];
  const isSafe = answer ? answer.to !== line[at].to : isOver(line[at].fen);
  if (!isSafe) return null;
  let { from } = line[at];
  for (let i = at - 1; i >= 0; i--) {
    if (line[i].color === color && line[i].to === from) from = line[i].from;
  }
  return from;
}

/** What the best line wins with its first or its second move and the played move does not. */
function missedPiece(
  fenBefore: string,
  best: MoveResult[],
  played: MoveResult[],
  isCostly: boolean,
): Fact | null {
  const [first, , second] = best;
  const sign = first.color === 'w' ? 1 : -1;
  const start = sign * materialBalance(fenBefore);
  const balance = (line: MoveResult[], plies: number) =>
    sign * materialBalance(untilQuiet(line, plies).at(-1)!.fen);
  /** Whether the best line has won something by then, and so much more than the played one. */
  const isAhead = (plies: number, by: number) =>
    reaches(best, plies) &&
    reaches(played, plies) &&
    balance(best, plies) > start &&
    balance(best, plies) - balance(played, plies) >= by;

  const isLasting = LONGER_PLIES.every((n) => best.length < n || balance(best, n) > start);
  if (!isLasting) return null;

  const isPawn = first.captured === 'p';
  /** The piece that would have fallen with the second move. */
  const missedNext = (): Fact | null => {
    if (!second?.captured || PIECE_VALUE[second.captured] < 3) return null;
    if (!isAhead(COMPARED_PLIES, WORTH_NAMING)) return null;
    if (-givenUp(best.slice(0, COMPARED_PLIES), first.color) < WORTH_NAMING) return null;
    // In the game the same piece may have been taken at once.
    if (played[0].isCapture && played[0].to === second.to) return null;
    if (!isForced(best, 2, fenBefore, isCostly)) return null;
    // A rook for a bishop is material, but no rook, whatever pawns come with it.
    const worth = PIECE_VALUE[second.captured];
    const byIt = -givenUp(best.slice(0, COMPARED_PLIES), first.color) - Number(isPawn);
    const isWhole =
      balance(best, COMPARED_PLIES) - start >= worth - 1 && (!isPawn || byIt >= worth - 1);
    return isWhole
      ? { kind: 'missed-win', piece: second.captured, san: first.san, then: second.san }
      : { kind: 'missed-later', piece: null, n: 2, san: first.san };
  };

  const next = missedNext();
  // A piece that falls behind a pawn is what there is to say.
  if (isPawn && next) return next;
  if (first.captured) {
    const won = balance(best, COMPARED_PLIES) - start;
    if (
      // A piece that is only traded is not missed, even if the trade brings a pawn.
      (isAhead(COMPARED_PLIES, WORTH_NAMING) && (isPawn || won >= WORTH_NAMING)) ||
      (isPawn && [4, PAWN_PLIES].every((n) => isAhead(n, 1)))
    ) {
      return { kind: 'missed-capture', piece: first.captured, san: first.san };
    }
  }
  return next;
}

/** What a fact costs, in pawns: the dearest is said first. */
function costOf(fact: Fact): number {
  switch (fact.kind) {
    case 'allows-mate':
    case 'missed-mate':
      return 100;
    case 'lets-through':
    case 'missed-promotion':
      return PIECE_VALUE.q - PIECE_VALUE.p;
    default:
      // Material that is no piece's worth is two pawns' worth or more.
      return 'piece' in fact ? (fact.piece ? PIECE_VALUE[fact.piece] : WORTH_NAMING) : 1;
  }
}

/**
 * The facts about a move, the one that costs most first, at most two. Empty when the move is
 * the engine's own choice or the engine was not asked.
 *
 * `deeds` is what the best move would have done, and `history` the moves of the game before
 * this one: some advice for the opening needs them, and is left out without them.
 */
export function factsOf(
  move: MoveResult,
  before: PositionEval,
  after: PositionEval,
  { deeds = [], history = [] }: { deeds?: Deed[]; history?: MoveResult[] } = {},
): Fact[] {
  const expected = bestLine(before, READ_PLIES);
  const [best] = expected;
  if (!best || best.uci === move.uci) return [];

  const facts: Fact[] = [];
  const mateBefore = mateFor(move, before) ?? 0;
  const mateAfter = move.isCheckmate ? 1 : (mateFor(move, after) ?? 0);
  if (mateAfter < 0 && mateBefore >= 0) facts.push({ kind: 'allows-mate', n: -mateAfter });
  if (mateBefore > 0 && mateAfter <= 0) {
    facts.push({ kind: 'missed-mate', n: mateBefore, san: best.san });
  }
  const hasMate = facts.length > 0;
  const isCostly = costIn(move, before, after) >= COSTLY;
  const played = [move, ...bestLine(after, READ_PLIES - 1)];
  const reply = bestLine(after, READ_PLIES);

  // The piece may have been taken after all, only with the wrong piece or for the wrong
  // promotion: then no chance to take it was missed.
  const tookIt = move.isCapture && move.to === best.to;
  const lost = lostPiece(before.fen, move, expected, after, isCostly);
  const material: { fact: Fact; amount: number }[] = [];
  const add = (fact: Fact, amount = costOf(fact)) => material.push({ fact, amount });

  // What a pawn does later is not worth a word beside a piece that is lost or left now.
  const missed =
    tookIt || mateBefore > 0 ? null : missedPiece(before.fen, expected, played, isCostly);
  // A piece that the best move wins only behind a pawn is later than that, too.
  const isPiece = [lost, best.captured === 'p' ? null : missed].some(
    (fact) => fact && costOf(fact) >= 3,
  );
  const theirs = hasMate || isPiece ? null : queening(reply, reply[0]?.color);
  const letsThrough = theirs !== null && !queening(expected, reply[0].color);
  if (letsThrough) add({ kind: 'lets-through', square: theirs });
  // Of two losses in one line the greater one is said.
  const later = hasMate || letsThrough ? null : lostLater(move, expected, after, isCostly);
  const isVague = lost?.kind === 'loses-material' && !lost.piece;
  if (later && (!lost || isVague || later.amount >= costOf(lost) + WORTH_NAMING)) {
    add(later.fact, later.amount);
  } else if (lost) {
    add(lost);
  }

  // Of a move that begins a forced mate there is something better to say than what it wins.
  let isMissed = missed !== null;
  if (!hasMate && !isPiece && !tookIt && mateBefore <= 0) {
    const ours = queening(expected, move.color);
    if (ours && !queening(played, move.color)) {
      add({ kind: 'missed-promotion', square: ours, san: best.san });
    } else if (!lost) {
      const later = missedLater(before.fen, expected, played, isCostly);
      if (later && (!missed || later.amount >= costOf(missed) + WORTH_NAMING)) {
        add(later.fact, later.amount);
        isMissed = false;
      }
    }
  }
  if (missed && isMissed) add(missed);
  if (isCostly && facts.length === 0 && material.length === 0) {
    // Nothing else explains so great a loss: the piece is taken, whatever comes after it.
    const taken = lostPiece(before.fen, move, expected, after, isCostly, true);
    if (taken?.kind === 'loses-next') add(taken);
  }
  material.sort((a, b) => b.amount - a.amount);
  // Beside a mate or a piece a pawn is not worth a word.
  const isWorthIt = (amount: number) => amount >= 2 || (!hasMate && material[0].amount < 3);
  facts.push(...material.filter(({ amount }) => isWorthIt(amount)).map(({ fact }) => fact));

  if (facts.length === 0) {
    const habit = habitOf(before.fen, move, expected, reply, { deeds, history });
    if (habit) facts.push(habit);
  }
  if (facts.length === 0) facts.push({ kind: 'better-move', san: best.san });
  return facts.slice(0, 2);
}
