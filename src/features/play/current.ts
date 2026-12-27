// The game in progress, kept so that it survives a reload of the page. Every tab of the
// site reads the same one.
import { CURRENT_GAME_KEY as KEY } from '@/lib/currentGame';
import { readGame, writeGame, type CurrentGame } from './game';
import { readText, watchText, writeText } from './store';

export function loadCurrent(): CurrentGame | null {
  return readGame(readText(KEY));
}

export function saveCurrent(game: CurrentGame): void {
  writeText(KEY, writeGame(game));
}

/** Whether this very game, with these moves, is the one that is kept. */
export function isCurrent(game: CurrentGame): boolean {
  return readText(KEY) === writeGame(game);
}

/**
 * Calls the listener when another tab has changed the game in progress or removed it.
 * Returns what ends that.
 */
export function watchCurrent(listener: () => void): () => void {
  return watchText(KEY, listener);
}

/**
 * Forgets the game in progress. With an id only when it is that game: a finished game is
 * let go once it is saved, and by then the next one may have begun.
 */
export function clearCurrent(id?: string): void {
  if (id === undefined || loadCurrent()?.setup.id === id) writeText(KEY, null);
}
