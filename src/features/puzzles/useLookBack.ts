// The position that is on the board: the present one, or an earlier one while the learner looks
// back with the buttons or the arrow keys.
import { useEffect, useState } from 'react';
import { type Shown, positionsOf, stepOfKey } from './lookBack';
import type { SolverState } from './solver';

export interface LookBack {
  /** What the board shows; null without a puzzle. */
  shown: Shown | null;
  /** An earlier position is shown: nothing can be moved. */
  isBack: boolean;
  canBack: boolean;
  canForward: boolean;
  /** One position back (-1) or forward (1). Does nothing where there is none. */
  go(step: -1 | 1): void;
}

export function useLookBack(solver: SolverState | null): LookBack {
  // How far back, and in which state of the puzzle. Whatever happens in the puzzle (a move, a
  // hint, another try) makes a new state, and so leads back to the present by itself.
  const [look, setLook] = useState<{ at: SolverState | null; steps: number }>({
    at: null,
    steps: 0,
  });
  const positions = solver ? positionsOf(solver) : [];
  const last = positions.length - 1;
  const steps = look.at === solver ? look.steps : 0;
  const canBack = steps < last;
  const canForward = steps > 0;

  function go(step: -1 | 1): void {
    if (step === -1 ? canBack : canForward) setLook({ at: solver, steps: steps - step });
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const step = stepOfKey(event);
      if (step === null) return;
      event.preventDefault();
      if (step === -1 ? canBack : canForward) setLook({ at: solver, steps: steps - step });
    }
    // On the window: whatever else on the page wants the key has had it by then.
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solver, steps, canBack, canForward]);

  return { shown: positions[last - steps] ?? null, isBack: steps > 0, canBack, canForward, go };
}
