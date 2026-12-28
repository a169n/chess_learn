// Whoever plays with the keyboard keeps their piece: a good move that is not the best goes back by
// itself, the board draws the piece anew on its square, and what had the focus is gone with it.
import { type RefObject, useEffect } from 'react';
import type { SolverState } from '../solver';

/** So long the board may take to draw it. */
const WITHIN_MS = 800;

export function usePieceFocus(
  solver: SolverState | null,
  board: RefObject<HTMLElement | null>,
  moveFocus: (element: HTMLElement | null) => void,
): void {
  const square = solver?.phase === 'solving' ? solver.nearMove?.from : undefined;
  useEffect(() => {
    // The piece has the focus still: the board follows a moment later.
    if (!square || !board.current?.contains(document.activeElement)) return;
    const until = performance.now() + WITHIN_MS;
    let frame = 0;
    const look = () => {
      const active = document.activeElement;
      if (!active || active === document.body) {
        const piece = `[data-square="${square}"] [role="button"]`;
        moveFocus(board.current?.querySelector<HTMLElement>(piece) ?? null);
      } else if (!board.current?.contains(active)) {
        // The learner has gone elsewhere.
        return;
      }
      if (performance.now() < until) frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [square, board, moveFocus]);
}
