// The latest games of a player on Chess.com. Only for the moment a learner asks for them:
// nothing else on the site needs api.chess.com, which some countries cannot reach.
//
//     const { games, older } = await fetchChesscomGames(name, { signal });
//     const before = await older?.({ signal });
//
// They reject with an `ImportError`, whose `reason` says what to tell the learner, or with an
// `AbortError` after `signal` was aborted.
import { isAbortError } from '@/engine';
import {
  ImportError,
  ask,
  newestFirst,
  pgnTag,
  playerName,
  readTimeControl,
  sideOf,
  type AskOptions,
  type GamePage,
  type ImportedGame,
} from './shared';

const API = 'https://api.chess.com/pub/player/';

/** With fewer games than this in a month, the one before it is asked for as well. */
const ENOUGH = 10;

/** How many months are looked through at once while they hold no game of standard chess. */
const EMPTY_MONTHS = 6;

/** How many months are looked through at once for the game of a link. */
export const MONTHS_TO_SEARCH = 3;

/** The parts of a game used here, as Chess.com writes them. */
interface ChesscomGame {
  uuid: string;
  /** 'https://www.chess.com/game/live/187023056718'. The links in a PGN have the uuid. */
  url?: string;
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

/** How many games of other variants the answer for a month has. */
function countOthers(data: unknown): number {
  const games = (data as { games?: unknown } | null)?.games;
  if (!Array.isArray(games)) return 0;
  return (games as (Partial<ChesscomGame> | null)[]).filter(
    (game) => typeof game?.rules === 'string' && game.rules !== 'chess',
  ).length;
}

async function askJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const text = await ask(url, 'application/json', signal);
  try {
    return JSON.parse(text);
  } catch {
    throw new ImportError('unreachable'); // A page that says the site is blocked, for example.
  }
}

/** The months in which a player has games, latest first. */
async function askMonths(name: string, signal?: AbortSignal): Promise<string[]> {
  // The API writes names in small letters and answers other spellings with a redirect.
  const address = `${API}${name.toLowerCase()}/games/archives`;
  return parseChesscomArchives(await askJson(address, signal)).reverse();
}

/** The games of the first of these months, and of the next ones while there are few. */
async function askGames(
  months: string[],
  name: string,
  { signal }: AskOptions = {},
): Promise<GamePage> {
  let games: ImportedGame[] = [];
  let looked = 0;
  let others = 0;
  const isEnough = () =>
    looked === months.length ||
    (games.length === 0 ? looked >= EMPTY_MONTHS : looked >= 2 || games.length >= ENOUGH);
  while (!isEnough()) {
    try {
      const month = await askJson(months[looked], signal);
      games = [...games, ...parseChesscomMonth(month, name)];
      others += countOthers(month);
    } catch (error) {
      // What is there is worth showing; the month that failed is the next one to ask for.
      if (isAbortError(error) || games.length === 0) throw error;
      break;
    }
    looked += 1;
  }
  const before = months.slice(looked);
  return {
    games: newestFirst(games),
    older: before.length > 0 ? (options) => askGames(before, name, options) : null,
    others,
  };
}

/** Asks Chess.com for the latest games of a player: a month of them, or two. */
export async function fetchChesscomGames(
  typedName: string,
  { signal }: AskOptions = {},
): Promise<GamePage> {
  const name = playerName(typedName);
  return askGames(await askMonths(name, signal), name, { signal });
}

export interface GameSearch {
  /** null: it is not among the games of the months that were looked through. */
  game: ImportedGame | null;
  /** How many months have been looked through, those of the searches before included. */
  looked: number;
  /** Looks through the months before; null when there are none. */
  older: ((options?: AskOptions) => Promise<GameSearch>) | null;
}

async function searchGame(
  months: string[],
  name: string,
  id: string,
  before: number,
  { signal }: AskOptions = {},
): Promise<GameSearch> {
  const now = months.slice(0, MONTHS_TO_SEARCH);
  for (const [index, month] of now.entries()) {
    const { games } = ((await askJson(month, signal)) ?? {}) as { games?: unknown };
    const found = (Array.isArray(games) ? (games as (ChesscomGame | null)[]) : []).find(
      (game) => game?.uuid === id || String(game?.url).split('/').at(-1) === id,
    );
    if (!found) continue;
    const game = readGame(found, name);
    if (!game) throw new ImportError('variant');
    return { game, looked: before + index + 1, older: null };
  }
  const rest = months.slice(now.length);
  const looked = before + now.length;
  return {
    game: null,
    looked,
    older: rest.length > 0 ? (options) => searchGame(rest, name, id, looked, options) : null,
  };
}

/**
 * Looks for the game of a link among the latest games of a player. Chess.com has no public
 * address for a single game, so one of its two players has to be known.
 */
export async function findChesscomGame(
  typedName: string,
  id: string,
  { signal }: AskOptions = {},
): Promise<GameSearch> {
  const name = playerName(typedName);
  return searchGame(await askMonths(name, signal), name, id, 0, { signal });
}

/**
 * The address of a month of games as one PGN file. For a link: opened by the visitor, it also
 * works where Chess.com does not answer a page of another site.
 */
export function chesscomFile(name: string, month: Date): string {
  const number = String(month.getMonth() + 1).padStart(2, '0');
  return `${API}${encodeURIComponent(name.toLowerCase())}/games/${month.getFullYear()}/${number}/pgn`;
}
