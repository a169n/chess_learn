// The game in progress, kept so that it survives a reload of the page.
import { readGame, writeGame, type CurrentGame } from './game';
import { readText, writeText } from './store';

const KEY = 'cl.play.current';

export function loadCurrent(): CurrentGame | null {
  return readGame(readText(KEY));
}

export function saveCurrent(game: CurrentGame): void {
  writeText(KEY, writeGame(game));
}

/**
 * Forgets the game in progress. With an id only when it is that game: a finished game is
 * let go once it is saved, and by then the next one may have begun.
 */
export function clearCurrent(id?: string): void {
  if (id === undefined || loadCurrent()?.setup.id === id) writeText(KEY, null);
}
