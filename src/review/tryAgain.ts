// "Try again": is the move the learner found instead good enough?
import { applyMove } from '@/chess';
import type { MoveInput, MoveResult } from '@/chess';
import type { Engine, Score } from '@/engine';
import { outcomeAt, whiteWinAt } from './positions';
import type { MoveReview } from './types';

/** A try is accepted when it loses at most this much against the best move. */
const ACCEPTED_LOSS = 4;
const TRY_DEPTH = 14;

export interface TryResult {
  /** The move that was tried, with the position it leads to. */
  move: MoveResult;
  accepted: boolean;
  /** It is the engine's first choice. */
  isBest: boolean;
  /** The mover's chance of winning after it, 0 to 100. */
  winAfter: number;
  /** The engine's score after it, from White's side; null where the engine was not asked. */
  score: Score | null;
  /** The opponent's best answer to it, in SAN; null where the engine was not asked. */
  reply: string | null;
  /** What it loses against the best evaluation of the review; it can be below 0. */
  loss: number;
}

/**
 * Judges a move tried in place of a reviewed one, played from `reviewed.fenBefore`. The
 * engine is asked only when the review and the rules do not know the answer: not about the
 * best move, the move from the game, or a move that ends the game.
 *
 * null when the move is not legal there. Rejects with an `AbortError` when `signal` aborts,
 * and when the engine fails.
 */
export async function tryMove(
  reviewed: MoveReview,
  input: MoveInput | string,
  engine: Pick<Engine, 'analyse'>,
  { signal }: { signal?: AbortSignal } = {},
): Promise<TryResult | null> {
  const move = applyMove(reviewed.fenBefore, input);
  if (!move) return null;

  const isBest = move.uci === reviewed.best?.uci;
  const judge = (
    winAfter: number,
    score: Score | null = null,
    reply: string | null = null,
  ): TryResult => {
    const loss = reviewed.winBefore - winAfter;
    const accepted = isBest || loss <= ACCEPTED_LOSS;
    return { move, accepted, isBest, winAfter, score, reply, loss };
  };
  if (isBest) return judge(reviewed.winBefore);
  if (move.uci === reviewed.uci) return judge(reviewed.winAfter);

  const { depth, lines } = outcomeAt(move.fen)
    ? { depth: 0, lines: [] }
    : await engine.analyse(move.fen, { depth: TRY_DEPTH, multipv: 1, signal });
  const whiteWin = whiteWinAt({ fen: move.fen, depth, lines });
  const [line] = lines;
  const reply = line?.pv[0] ? applyMove(move.fen, line.pv[0]) : null;
  return judge(
    move.color === 'w' ? whiteWin : 100 - whiteWin,
    line?.score ?? null,
    reply?.san ?? null,
  );
}
