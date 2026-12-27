// The answer that punishes a wrong move, shown by an arrow. For the move of the game it is saved
// with the puzzle; for any other the engine is asked, which takes a moment. Nothing waits for it: an
// answer that comes when the learner has gone on is dropped, and without an engine there is none.
import { useEffect, useState } from 'react';
import { type MoveResult, applyMove, positionStatus } from '@/chess';
import type { Pool } from '@/mistakes/look';
import type { SolverState } from '../solver';

const DEPTH = 12;
/** The wrong move is answered first: the head that is shaken, and the words. */
const FIRST_MS = 450;

const isOver = (fen: string) => {
  const { isCheckmate, isStalemate, isInsufficientMaterial } = positionStatus(fen);
  return isCheckmate || isStalemate || isInsufficientMaterial;
};

async function replyTo(
  { puzzle, moves, wrongMove }: SolverState,
  pool: Pool,
  signal: AbortSignal,
): Promise<MoveResult | null> {
  const { own } = puzzle;
  if (!own || !wrongMove || isOver(wrongMove.fen)) return null;
  const isOld = moves.length === 1 && wrongMove.uci === own.played;
  if (isOld && own.reply) return applyMove(wrongMove.fen, own.reply);
  const limits = { depth: DEPTH, multipv: 1 };
  const [found] = await pool.analyseMany([wrongMove.fen], limits, undefined, signal);
  const best = found.lines[0]?.pv[0];
  return best ? applyMove(wrongMove.fen, best) : null;
}

export function useReply(solver: SolverState | null, pool: Pool): MoveResult | null {
  const [found, setFound] = useState<{ to: SolverState; reply: MoveResult } | null>(null);
  const asks = solver?.phase === 'wrong' && solver.puzzle.own ? solver : null;
  useEffect(() => {
    if (!asks) return;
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
