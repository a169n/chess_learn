// The latest games of a player on Lichess. Only for the moment a learner asks for them:
// nothing else on the site needs lichess.org.
//
//     const { games, older } = await fetchLichessGames(name, { signal });
//     const game = await fetchLichessGame(id, name, { signal });
//
// They reject with an `ImportError`, whose `reason` says what to tell the learner, or with an
// `AbortError` after `signal` was aborted.
import {
  ImportError,
  ask,
  newestFirst,
  pgnTag,
  playerName,
  sideOf,
  type AskOptions,
  type GamePage,
  type ImportedGame,
  type TimeControl,
} from './shared';

/** How many games are asked for at once. */
const PAGE = 20;

/** The parts of a game used here, as Lichess writes them. Any of them may be missing. */
interface LichessGame {
  id: string;
  variant: string;
  createdAt: number;
  players: { white?: LichessPlayer; black?: LichessPlayer };
  moves: string;
  pgn: string;
  clock?: { initial: number; increment: number };
  daysPerTurn?: number;
}

interface LichessPlayer {
  /** Missing for the computer and for players without an account. */
  user?: { name: string };
  rating?: number;
}

/** The variants that follow the rules of chess. The second starts from a given position. */
const CHESS = ['standard', 'fromPosition'];

function readGame(line: string, player: string): ImportedGame | null {
  try {
    const game = JSON.parse(line) as LichessGame;
    if (!CHESS.includes(game.variant) || !game.moves || !game.id || !game.pgn) return null;
    const { white, black } = game.players;
    const names = {
      white: white?.user?.name ?? pgnTag(game.pgn, 'White') ?? '?',
      black: black?.user?.name ?? pgnTag(game.pgn, 'Black') ?? '?',
    };
    let timeControl: TimeControl | null = null;
    if (game.clock) {
      const { initial, increment } = game.clock;
      timeControl = { kind: 'clock', initial, increment };
    } else if (game.daysPerTurn) {
      timeControl = { kind: 'daily', days: game.daysPerTurn };
    }
    return {
      id: `lichess:${game.id}`,
      source: 'lichess',
      pgn: game.pgn,
      ...names,
      whiteRating: white?.rating,
      blackRating: black?.rating,
      learner: sideOf(player, names.white, names.black),
      result: pgnTag(game.pgn, 'Result') ?? '*',
      playedAt: game.createdAt,
      timeControl,
    };
  } catch {
    return null;
  }
}

/**
 * Reads what `/api/games/user/{name}` answers with `pgnInJson=true`: one game as JSON on
 * each line. Games of other variants, games without a move and lines that cannot be read
 * are left out. Newest first.
 */
export function parseLichessGames(ndjson: string, player: string): ImportedGame[] {
  const games = ndjson.split('\n').map((line) => (line.trim() ? readGame(line, player) : null));
  return newestFirst(games.filter((game) => game !== null));
}

/** The games a player has begun before a moment, or the latest ones. */
async function askGames(
  name: string,
  before: number | null,
  { signal }: AskOptions = {},
): Promise<GamePage> {
  const url =
    `https://lichess.org/api/games/user/${name}?max=${PAGE}&opening=true&pgnInJson=true` +
    (before === null ? '' : `&until=${before - 1}`);
  const answer = await ask(url, 'application/x-ndjson', signal);
  // Counted with the games that are left out of the list: a full page has more behind it.
  const begun = [...answer.matchAll(/^\{.*?"createdAt":(\d+)/gm)].map((match) => Number(match[1]));
  const variants = [...answer.matchAll(/^\{.*?"variant":"(\w+)"/gm)].map((match) => match[1]);
  return {
    games: parseLichessGames(answer, name),
    older: begun.length < PAGE ? null : (options) => askGames(name, Math.min(...begun), options),
    others: variants.filter((variant) => !CHESS.includes(variant)).length,
  };
}

/** Asks Lichess for the latest games of a player. */
export async function fetchLichessGames(
  typedName: string,
  options?: AskOptions,
): Promise<GamePage> {
  return askGames(playerName(typedName), null, options);
}

/** Asks Lichess for one game. `player` is who the learner is, where that is known. */
export async function fetchLichessGame(
  id: string,
  player: string,
  { signal }: AskOptions = {},
): Promise<ImportedGame> {
  const url = `https://lichess.org/game/export/${id}?opening=true&pgnInJson=true`;
  const answer = await ask(url, 'application/json', signal, 'no-such-game');
  const game = readGame(answer, player);
  if (game) return game;
  let data: Partial<LichessGame> | null = null;
  try {
    data = JSON.parse(answer) as Partial<LichessGame> | null;
  } catch {
    // Something else than Lichess has answered.
  }
  if (!data?.id) throw new ImportError('unreachable');
  // Without moves there is nothing to look at yet.
  throw new ImportError(CHESS.includes(data.variant ?? '') ? 'no-such-game' : 'variant');
}
