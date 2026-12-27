// Where the reader is in a game. It is kept with the page's entry in the browser's history:
// whoever comes back from the analysis page, or loads the page anew, finds the report at
// that move. And it is kept for the tab: the other language is another page.
import { hasReturned } from '@/lib/returning';

const KEY = 'cl.review.place';

const isPlace = (place: unknown, moves: number): place is number =>
  typeof place === 'number' && Number.isInteger(place) && place >= 0 && place <= moves;

const placeOfEntry = () => (window.history.state as { ply?: unknown } | null)?.ply;

function placeOfTab(gameId: string): unknown {
  try {
    const { game, ply } = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') ?? {};
    return game === gameId ? ply : undefined;
  } catch {
    return undefined; // There is no storage, or something that is not JSON.
  }
}

/** How many moves had been played where the report was left. 0 when it was never opened. */
export function savedPlace(gameId: string, moves: number, returning = hasReturned()): number {
  const ofEntry = placeOfEntry();
  if (isPlace(ofEntry, moves)) return ofEntry;
  const ofTab = returning ? placeOfTab(gameId) : 0;
  return isPlace(ofTab, moves) ? ofTab : 0;
}

export function savePlace(gameId: string, ply: number): void {
  if ((placeOfEntry() ?? 0) !== ply) {
    try {
      window.history.replaceState({ ply }, '');
    } catch {
      // Safari refuses too many changes in a short time. The next step tries again.
    }
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ game: gameId, ply }));
  } catch {
    // Then the other language begins at the start of the game.
  }
}
