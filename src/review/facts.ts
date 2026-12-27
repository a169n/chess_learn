// What can be said for certain about a move that was not the best one. Every fact is read
// from the engine's lines before and after the move; what they do not confirm is not said.
import { PIECE_VALUE, attackers, materialBalance, positionStatus } from '@/chess';
import type { MoveResult } from '@/chess';
import { bestLine, givenUp } from './lines';
import type { Fact, PositionEval } from './types';

/** Differences in material below this are not worth a sentence, in pawns. */
const WORTH_NAMING = 2;

/** How far two lines are compared, in plies. Even, so that a capture can be answered. */
const COMPARED_PLIES = 4;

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

/** The piece the opponent takes at once and keeps, by the engine's line after the move. */
function lostPiece(move: MoveResult, after: PositionEval): Fact | null {
  const line = bestLine(after, COMPARED_PLIES);
  const [reply] = line;
  if (!reply?.captured || PIECE_VALUE[reply.captured] < 3) return null;
  // The line has to show the mover's answer, unless there can be none.
  if (line.length < 2 && !isOver(reply.fen)) return null;
  // Counted from before the move, so that a piece taken by the move itself is a trade.
  // The mover may win the piece back with the answer to the capture or with the move after it.
  const lost = [line.slice(0, 2), line].map((part) => givenUp([move, ...part], move.color));
  if (Math.min(...lost) < WORTH_NAMING) return null;
  return attackers(move.fen, reply.to, move.color).length === 0
    ? { kind: 'hangs-piece', piece: reply.captured, square: reply.to, capturedBy: reply.san }
    : { kind: 'loses-material', piece: reply.captured, after: reply.san };
}

/** Whether the best line, which begins with a capture, wins material the played move does not. */
function winsMaterial(fenBefore: string, best: MoveResult[], played: MoveResult[]): boolean {
  const complete = (line: MoveResult[]) =>
    line.length === COMPARED_PLIES || (line.length > 0 && isOver(line[line.length - 1].fen));
  if (!complete(best) || !complete(played)) return false;
  const sign = best[0].color === 'w' ? 1 : -1;
  const balance = (fen: string) => sign * materialBalance(fen);
  const bestEnd = balance(best[best.length - 1].fen);
  return (
    bestEnd > balance(fenBefore) && bestEnd - balance(played[played.length - 1].fen) >= WORTH_NAMING
  );
}

/**
 * The facts about a move, most important first, at most two. Empty when the move is the
 * engine's own choice or the engine was not asked.
 */
export function factsOf(move: MoveResult, before: PositionEval, after: PositionEval): Fact[] {
  const expected = bestLine(before, COMPARED_PLIES);
  const [best] = expected;
  if (!best || best.uci === move.uci) return [];

  const facts: Fact[] = [];
  const mateBefore = mateFor(move, before) ?? 0;
  const mateAfter = move.isCheckmate ? 1 : (mateFor(move, after) ?? 0);
  if (mateAfter < 0 && mateBefore >= 0) facts.push({ kind: 'allows-mate', n: -mateAfter });
  if (mateBefore > 0 && mateAfter <= 0) {
    facts.push({ kind: 'missed-mate', n: mateBefore, san: best.san });
  }

  const lost = lostPiece(move, after);
  if (lost) facts.push(lost);

  // The piece may have been taken after all, only with the wrong piece or for the wrong
  // promotion: then no chance to take it was missed.
  const tookIt = move.isCapture && move.to === best.to;
  // Of a move that begins a forced mate there is something better to say than what it takes.
  if (best.captured && !tookIt && mateBefore <= 0) {
    const played = [move, ...bestLine(after, COMPARED_PLIES - 1)];
    if (winsMaterial(before.fen, expected, played)) {
      facts.push({ kind: 'missed-capture', piece: best.captured, san: best.san });
    }
  }

  if (facts.length === 0) facts.push({ kind: 'better-move', san: best.san });
  return facts.slice(0, 2);
}
