// What can be said for certain about a move that was not the best one. Every fact is read
// from the engine's lines before and after the move; what they do not confirm is not said.
import { PIECE_VALUE, attackers, materialBalance, positionStatus } from '@/chess';
import type { MoveResult } from '@/chess';
import { READ_PLIES, bestLine, givenUp, untilQuiet } from './lines';
import type { Fact, PositionEval } from './types';

/** Differences in material below this are not worth a sentence, in pawns. */
const WORTH_NAMING = 2;

/** How far two lines are compared, in plies. Even, so that a capture can be answered. */
const COMPARED_PLIES = 4;

/** A pawn alone is named when it is still gone after so many plies: pawns are often won back. */
const PAWN_PLIES = 6;

/** A mate from the mover's side: more than 0 when the mover gives it. null without a mate. */
function mateFor(move: MoveResult, evaluation: PositionEval): number | null {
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

/** What the opponent takes with the first or the second reply and keeps, by the engine's line. */
function lostPiece(move: MoveResult, best: MoveResult[], after: PositionEval): Fact | null {
  const line = bestLine(after, READ_PLIES);
  const [reply, , second] = line;
  // The line has to show the mover's answer, unless there can be none.
  if (!reply || !reaches(line, 2)) return null;
  // Counted from before the move, so that a piece taken by the move itself is a trade.
  const lostAfter = (plies: number) => givenUp([move, ...untilQuiet(line, plies)], move.color);

  if (reply.captured) {
    const isPawn = reply.captured === 'p';
    const isLost = isPawn
      ? reaches(line, PAWN_PLIES) && Math.min(...[2, 4, PAWN_PLIES].map(lostAfter)) >= 1
      : // The mover may win the piece back with the answer to the capture or with the move after it.
        Math.min(...[2, COMPARED_PLIES].map(lostAfter)) >= WORTH_NAMING;
    if (isLost) {
      return attackers(move.fen, reply.to, move.color).length === 0
        ? { kind: 'hangs-piece', piece: reply.captured, square: reply.to, capturedBy: reply.san }
        : { kind: 'loses-material', piece: reply.captured, after: reply.san };
    }
  }
  if (second?.captured && PIECE_VALUE[second.captured] >= 3 && reaches(line, COMPARED_PLIES)) {
    // What is lost in the best line as well is not the fault of this move.
    const anyway = Math.max(0, givenUp(untilQuiet(best, COMPARED_PLIES), move.color));
    if (lostAfter(COMPARED_PLIES) - anyway >= WORTH_NAMING) {
      return { kind: 'loses-next', piece: second.captured, after: reply.san, then: second.san };
    }
  }
  return null;
}

/** What the best line wins with its first or its second move and the played move does not. */
function missedPiece(fenBefore: string, best: MoveResult[], played: MoveResult[]): Fact | null {
  const [first, , second] = best;
  const sign = first.color === 'w' ? 1 : -1;
  const balance = (line: MoveResult[], plies: number) =>
    sign * materialBalance(untilQuiet(line, plies).at(-1)!.fen);
  /** Whether the best line has won something by then, and so much more than the played one. */
  const isAhead = (plies: number, by: number) =>
    reaches(best, plies) &&
    reaches(played, plies) &&
    balance(best, plies) > sign * materialBalance(fenBefore) &&
    balance(best, plies) - balance(played, plies) >= by;

  if (first.captured) {
    const isPawn = first.captured === 'p';
    if (
      isAhead(COMPARED_PLIES, WORTH_NAMING) ||
      (isPawn && [4, PAWN_PLIES].every((n) => isAhead(n, 1)))
    ) {
      return { kind: 'missed-capture', piece: first.captured, san: first.san };
    }
  }
  if (
    second?.captured &&
    PIECE_VALUE[second.captured] >= 3 &&
    isAhead(COMPARED_PLIES, WORTH_NAMING)
  ) {
    return { kind: 'missed-win', piece: second.captured, san: first.san, then: second.san };
  }
  return null;
}

/**
 * The facts about a move, most important first, at most two. Empty when the move is the
 * engine's own choice or the engine was not asked.
 */
export function factsOf(move: MoveResult, before: PositionEval, after: PositionEval): Fact[] {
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

  const lost = lostPiece(move, expected, after);
  // Beside a mate a pawn is not worth a word.
  if (lost && !(facts.length > 0 && 'piece' in lost && lost.piece === 'p')) facts.push(lost);

  // The piece may have been taken after all, only with the wrong piece or for the wrong
  // promotion: then no chance to take it was missed.
  const tookIt = move.isCapture && move.to === best.to;
  // Of a move that begins a forced mate there is something better to say than what it takes.
  if (!tookIt && mateBefore <= 0) {
    const missed = missedPiece(before.fen, expected, [move, ...bestLine(after, READ_PLIES - 1)]);
    if (missed) facts.push(missed);
  }

  if (facts.length === 0) facts.push({ kind: 'better-move', san: best.san });
  return facts.slice(0, 2);
}
