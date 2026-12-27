// The latest games of a player on Chess.com. Only for the moment a learner asks for them:
// nothing else on the site needs api.chess.com, which some countries cannot reach.
//
//     const games = await fetchChesscomGames(name, { signal });
//
// It rejects with an `ImportError`, whose `reason` says what to tell the learner, or with an
// `AbortError` after `signal` was aborted.
import { isAbortError } from '@/engine';
import {
  ImportError,
  LIST_LENGTH,
  ask,
  newestFirst,
  pgnTag,
  playerName,
  sideOf,
  type ImportedGame,
  type TimeControl,
} from './shared';

const API = 'https://api.chess.com/pub/player/';

/** With fewer games than this in the latest month, the one before it is asked for as well. */
const ENOUGH = 10;

/** The parts of a game used here, as Chess.com writes them. */
interface ChesscomGame {
  uuid: string;
  /** Missing where the game has no moves in PGN. */
  pgn?: string;
  /** 'chess', 'chess960', 'bughouse' and others. */
  rules: string;
  /** In seconds. */
  end_time: number;
  /** '600', '60+1' or, for days, '1/86400': one move in so many seconds. */
  time_control: string;
  white: { username: string; rating?: number };
  black: { username: string; rating?: number };
}

function readTimeControl(text: string): TimeControl | null {
  const daily = /^1\/(\d+)$/.exec(text);
  if (daily) return { kind: 'daily', days: Math.max(1, Math.round(Number(daily[1]) / 86_400)) };
  const clock = /^(\d+)(?:\+(\d+))?$/.exec(text);
  return clock && { kind: 'clock', initial: Number(clock[1]), increment: Number(clock[2] ?? 0) };
}

function readGame(game: ChesscomGame | null, player: string): ImportedGame | null {
  if (game?.rules !== 'chess' || !game.pgn || !game.white || !game.black) return null;
  const [white, black] = [game.white.username, game.black.username];
  if (typeof game.pgn !== 'string' || typeof white !== 'string' || typeof black !== 'string') {
    return null;
  }
  return {
    id: `chesscom:${game.uuid}`,
    source: 'chesscom',
    pgn: game.pgn,
    white,
    black,
    whiteRating: game.white.rating,
    blackRating: game.black.rating,
    learner: sideOf(player, white, black),
    result: pgnTag(game.pgn, 'Result') ?? '*',
    playedAt: game.end_time * 1000,
    timeControl: readTimeControl(String(game.time_control)),
  };
}

/**
 * Reads what `/pub/player/{name}/games/archives` answers: the addresses of the months in
 * which the player has games, oldest first. Addresses outside this API are left out.
 */
export function parseChesscomArchives(data: unknown): string[] {
  const archives = (data as { archives?: unknown } | null)?.archives;
  if (!Array.isArray(archives)) return [];
  return archives.filter(
    (address): address is string => typeof address === 'string' && address.startsWith(API),
  );
}

/**
 * Reads what the address of a month answers. Games of other variants and games that cannot
 * be read are left out. Newest first.
 */
export function parseChesscomMonth(data: unknown, player: string): ImportedGame[] {
  const games = (data as { games?: unknown } | null)?.games;
  if (!Array.isArray(games)) return [];
  return newestFirst(
    (games as (ChesscomGame | null)[])
      .map((game) => readGame(game, player))
      .filter((game) => game !== null),
  );
}

async function askJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const text = await ask(url, 'application/json', signal);
  try {
    return JSON.parse(text);
  } catch {
    throw new ImportError('unreachable'); // A page that says the site is blocked, for example.
  }
}

/** Asks Chess.com for the latest games of a player. An empty list: the player has none. */
export async function fetchChesscomGames(
  typedName: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<ImportedGame[]> {
  const name = playerName(typedName);
  // The API writes names in small letters and redirects other spellings, which a browser
  // does not always follow across sites.
  const address = `${API}${name.toLowerCase()}/games/archives`;
  const months = parseChesscomArchives(await askJson(address, signal));
  const [latest, before] = months.slice(-2).reverse();
  if (!latest) return [];

  let games = parseChesscomMonth(await askJson(latest, signal), name);
  if (before && games.length < ENOUGH) {
    try {
      games = [...games, ...parseChesscomMonth(await askJson(before, signal), name)];
    } catch (error) {
      // The latest games are there; the older ones are not worth an error of their own.
      if (isAbortError(error) || games.length === 0) throw error;
    }
  }
  return newestFirst(games).slice(0, LIST_LENGTH);
}
