// A game that one page hands to the analysis board: it is left in the tab's storage before
// the visitor is led there, and is read once.

export interface HandedGame {
  pgn: string;
  /** How many moves of the main line have been played where the board should stand. */
  at: number;
  /** The side at the bottom. */
  orientation: 'white' | 'black';
}

const KEY = 'cl.analysis.handed';

/** False when the browser keeps nothing: the game has to be handed over in another way. */
export function handOver(game: HandedGame): boolean {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(game));
    return true;
  } catch {
    return false;
  }
}

export function handedGame(): HandedGame | null {
  try {
    const { pgn, at, orientation } = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') ?? {};
    if (typeof pgn !== 'string') return null;
    return {
      pgn,
      at: Number.isInteger(at) ? at : 0,
      orientation: orientation === 'black' ? 'black' : 'white',
    };
  } catch {
    return null; // There is no storage, or something that is not JSON.
  }
}

/** Takes the game out of storage, once it is on the board. */
export function forgetHandedGame(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Without storage nothing was handed over.
  }
}
