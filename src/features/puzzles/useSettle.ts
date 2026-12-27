// Buttons that take each other's place: "Next puzzle" becomes "Hint", and "Hint" becomes
// "Solution", which counts as failed. A double click must not press both, so for a moment
// after a press the button that has come takes none.
import { useCallback, useEffect, useRef } from 'react';

const SETTLE_MS = 400;

export interface Settle {
  /** Whether a press now may still belong to the one before it. */
  isSettling: () => boolean;
  /** Does what a button is there for, unless `isSettling`. */
  press: (run: () => void) => void;
}

/** `shows` tells which buttons there are: it changes when others take their place. */
export function useSettle(shows: string): Settle {
  // The time runs from the press and again from the change it has brought, which may take a
  // while to come: the next puzzle is loaded first. A change that comes from the board, after
  // a move, or by itself starts nothing.
  const last = useRef({ at: -Infinity, waits: false });
  useEffect(() => {
    last.current = { at: last.current.waits ? performance.now() : -Infinity, waits: false };
  }, [shows]);

  const isSettling = useCallback(() => performance.now() - last.current.at < SETTLE_MS, []);
  const press = useCallback(
    (run: () => void) => {
      if (isSettling()) return;
      last.current = { at: performance.now(), waits: true };
      run();
    },
    [isSettling],
  );
  return { isSettling, press };
}
