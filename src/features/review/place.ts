// Where the reader is in a game, kept with the page's entry in the browser's history: whoever
// comes back from the analysis page, or loads the page anew, finds the report at that move.

/** How many moves had been played where the report was left. 0 when it was never opened. */
export function savedPlace(moves: number): number {
  const place = (window.history.state as { ply?: unknown } | null)?.ply;
  return typeof place === 'number' && Number.isInteger(place) && place > 0 && place <= moves
    ? place
    : 0;
}

export function savePlace(ply: number): void {
  if (savedPlace(Infinity) === ply) return;
  try {
    window.history.replaceState({ ply }, '');
  } catch {
    // Safari refuses too many changes in a short time. The next step tries again.
  }
}
