// What the evaluation bar shows: the engine's score of the position on the board.
import { useEffect, useState } from 'react';
import { positionStatus } from '@/chess';
import type { Score } from '@/engine';
import { evaluate } from '@/engine/bot';
import type { EngineKeeper } from './engineKeeper';

/**
 * The score of `fen` from White's side at full strength, whatever level the computer plays
 * at. While a new position is worked out the last score stays, so that the bar does not
 * jump to the middle with every move. Scores are remembered: stepping back through the
 * game asks for nothing twice. A bar without a score is all that a failure leads to.
 */
export function useEvaluation(keeper: EngineKeeper, fen: string, enabled: boolean): Score | null {
  const [scores, setScores] = useState<ReadonlyMap<string, Score>>(new Map());
  const [shown, setShown] = useState<Score | null>(null);

  const found = scores.get(fen);
  if (found && found !== shown) setShown(found);

  const wanted = enabled && !found;
  useEffect(() => {
    if (!wanted || positionStatus(fen).legalMoveCount === 0) return;
    const controller = new AbortController();
    const { signal } = controller;
    keeper
      .ask((engine) => evaluate(engine, fen, signal), signal)
      .then(
        (score) => {
          if (score && !signal.aborted) setScores((known) => new Map(known).set(fen, score));
        },
        () => undefined,
      );
    return () => controller.abort();
  }, [keeper, fen, wanted]);

  return enabled ? shown : null;
}
