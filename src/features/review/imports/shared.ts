// What the imports from Lichess and from Chess.com have in common.
import type { Color } from '@/chess';

export type TimeControl =
  /** Seconds on the clock and seconds added for each move. */
  | { kind: 'clock'; initial: number; increment: number }
  /** A correspondence game: days for each move. */
  | { kind: 'daily'; days: number };

/** One game in the list a learner chooses from. */
export interface ImportedGame {
  /** Unique across both sites: 'lichess:lkJHPrYa'. Fit for `StoredGame.id`. */
  id: string;
  source: 'lichess' | 'chesscom';
  /** The whole game with its tags, for `parseGame`. */
  pgn: string;
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  /** The side the player who was asked for had: the other side is the opponent. */
  learner: Color | null;
  /** '1-0', '0-1', '1/2-1/2' or '*'. */
  result: string;
  /** In milliseconds, as `Date.now()`. */
  playedAt: number;
  /** null for a game without a clock. */
  timeControl: TimeControl | null;
}

/** Why a list of games could not be had. Each reason has its own words on the screen. */
export type ImportFailure = 'no-such-player' | 'too-many-requests' | 'unreachable';

export class ImportError extends Error {
  readonly reason: ImportFailure;

  constructor(reason: ImportFailure) {
    super(`import failed: ${reason}`);
    this.name = 'ImportError';
    this.reason = reason;
  }
}

/** How many games a list shows. */
export const LIST_LENGTH = 20;

/** How long a site may take to answer, in milliseconds. */
const PATIENCE = 30_000;

/** The value of a tag of a PGN, without reading its moves. */
export function pgnTag(pgn: string, name: string): string | undefined {
  const value = new RegExp(`^\\[${name} "(.*)"\\]\\s*$`, 'm').exec(pgn)?.[1];
  return value?.replace(/\\(.)/g, '$1'); // A quote inside a value is written \".
}

export function newestFirst(games: ImportedGame[]): ImportedGame[] {
  return [...games].sort((a, b) => b.playedAt - a.playedAt);
}

/** The side a player had. Neither site tells names apart by capital letters. */
export function sideOf(name: string, white: string, black: string): Color | null {
  const wanted = name.toLowerCase();
  if (white.toLowerCase() === wanted) return 'w';
  return black.toLowerCase() === wanted ? 'b' : null;
}

/** A clock as chess players write it: '10+0', '3+2', '½+0' (minutes, then seconds per move). */
export function clockText({ initial, increment }: Extract<TimeControl, { kind: 'clock' }>): string {
  const minutes = { 15: '¼', 30: '½', 45: '¾' }[initial] ?? String(Math.round(initial / 6) / 10);
  return `${minutes}+${increment}`;
}

/** The name as it was typed, without spaces and an '@' around it. Throws for what is no name. */
export function playerName(typed: string): string {
  const name = typed.trim().replace(/^@/, '');
  // Both sites allow only these, so there is no such player and no need to ask.
  if (!/^[A-Za-z0-9_-]{2,40}$/.test(name)) throw new ImportError('no-such-player');
  return name;
}

/**
 * The text a site answers with. Rejects with an `ImportError`, or with an `AbortError` when
 * `signal` was aborted.
 */
export async function ask(url: string, accept: string, signal?: AbortSignal): Promise<string> {
  const stopper = new AbortController();
  const stop = () => stopper.abort();
  if (signal?.aborted) stop();
  signal?.addEventListener('abort', stop, { once: true });
  const timer = setTimeout(stop, PATIENCE);
  try {
    const response = await fetch(url, { headers: { Accept: accept }, signal: stopper.signal });
    if (response.status === 404) throw new ImportError('no-such-player');
    if (response.status === 429) throw new ImportError('too-many-requests');
    if (!response.ok) throw new ImportError('unreachable');
    return await response.text();
  } catch (error) {
    if (signal?.aborted) throw new DOMException('The import was cancelled', 'AbortError');
    throw error instanceof ImportError ? error : new ImportError('unreachable');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}
