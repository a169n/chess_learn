// The answer that punishes a wrong move, shown by an arrow, and why the move was wrong. For the move
// of the game it is saved with the puzzle; for any other the engine is asked, which takes a moment.
// Nothing waits for it: an answer that comes when the learner has gone on is dropped, and without an
// engine there is none.
import { useEffect, useState } from 'react';
import { type MoveResult, positionStatus } from '@/chess';
import type { Pool } from '@/mistakes/look';
import { type Why, prizeIn, whyWrong } from '@/mistakes/why';
import { playLine } from '@/review/lines';
import type { SolverState } from '../solver';

const DEPTH = 12;
/** The wrong move is answered first: the head that is shaken, and the words. */
const FIRST_MS = 450;

/** So far the line is read. */
const PLIES = 10;

export interface Reply {
  move: MoveResult;
  why: Why;
}

const isOver = (fen: string) => {
  const { isCheckmate, isStalemate, isInsufficientMaterial } = positionStatus(fen);
  return isCheckmate || isStalemate || isInsufficientMaterial;
};

async function replyTo(
  { puzzle, moves, wrongMove, solution, rest }: SolverState,
  pool: Pool,
  signal: AbortSignal,
): Promise<Reply | null> {
  const { own } = puzzle;
  if (!own || !wrongMove || isOver(wrongMove.fen)) return null;
  const isOld = moves.length === 1 && wrongMove.uci === own.played;
  const replyOf = (line: string[]): Reply | null => {
    const played = playLine(wrongMove.fen, line, PLIES);
    const prize = prizeIn([...solution, ...rest].slice(moves.length));
    return played.length > 0
      ? { move: played[0], why: whyWrong(wrongMove, played, own.goal, prize) }
      : null;
  };
  if (isOld && own.reply.length > 0) return replyOf(own.reply);
  const limits = { depth: DEPTH, multipv: 1 };
  const [found] = await pool.analyseMany([wrongMove.fen], limits, undefined, signal);
  return replyOf(found.lines[0]?.pv ?? []);
}

/** `pool`: null where there are no mistakes of the learner's own, which alone are answered. */
export function useReply(solver: SolverState | null, pool: Pool | null): Reply | null {
  const [found, setFound] = useState<{ to: SolverState; reply: Reply } | null>(null);
  const asks = solver?.phase === 'wrong' && solver.puzzle.own ? solver : null;
  useEffect(() => {
    if (!asks || !pool) return;
    const stopper = new AbortController();
    const { signal } = stopper;
    const first = new Promise((resolve) => setTimeout(resolve, FIRST_MS));
    Promise.all([replyTo(asks, pool, signal), first]).then(
      ([reply]) => {
        if (reply && !signal.aborted) setFound({ to: asks, reply });
      },
      () => {
        // The engine is stopped, or does not run here: the learner goes on without it.
      },
    );
    return () => stopper.abort();
  }, [asks, pool]);
  return found && found.to === solver ? found.reply : null;
}
