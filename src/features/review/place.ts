// Where the reader is in a game, and which side the board is seen from. It is kept with the
// page's entry in the browser's history: whoever comes back from the analysis page, or loads
// the page anew, finds the report at that move. And it is kept for the tab: the other language
// is another page.
import type { Color } from '@/chess';
import { hasReturned } from '@/lib/returning';

const KEY = 'cl.review.place';

export interface Place {
  /** How many moves have been played at the position the report stands on. */
  ply: number;
  /** The side at the bottom of the board; undefined where nothing is known of it. */
  bottom?: Color;
}

/** What storage holds, as far as it can be the place in a game of so many moves. */
function placeFrom(value: unknown, moves: number): Place | null {
  const { ply, bottom } = (value ?? {}) as { ply?: unknown; bottom?: unknown };
  if (typeof ply !== 'number' || !Number.isInteger(ply) || ply < 0) return null;
  const at = ply <= moves ? ply : 0;
  return bottom === 'w' || bottom === 'b' ? { ply: at, bottom } : { ply: at };
}

function placeOfTab(gameId: string): unknown {
  try {
    const place: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return (place as { game?: unknown } | null)?.game === gameId ? place : null;
  } catch {
    return null; // There is no storage, or something that is not JSON.
  }
}

/** Where the report was left. The start of the game when it was never opened. */
export function savedPlace(gameId: string, moves: number, returning = hasReturned()): Place {
  return (
    placeFrom(window.history.state, moves) ??
    (returning ? placeFrom(placeOfTab(gameId), moves) : null) ?? { ply: 0 }
  );
}

export function savePlace(gameId: string, { ply, bottom }: Place): void {
  const before = placeFrom(window.history.state, Infinity) ?? { ply: 0 };
  if (before.ply !== ply || before.bottom !== bottom) {
    try {
      window.history.replaceState({ ply, bottom }, '');
    } catch {
      // Safari refuses too many changes in a short time. The next step tries again.
    }
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ game: gameId, ply, bottom }));
  } catch {
    // Then the other language begins at the start of the game.
  }
}
