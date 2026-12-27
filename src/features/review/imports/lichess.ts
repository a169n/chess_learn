// The latest games of a player on Lichess. Only for the moment a learner asks for them:
// nothing else on the site needs lichess.org.
//
//     const games = await fetchLichessGames(name, { signal });
//
// It rejects with an `ImportError`, whose `reason` says what to tell the learner, or with an
// `AbortError` after `signal` was aborted.
import {
  LIST_LENGTH,
  ask,
  newestFirst,
  pgnTag,
  playerName,
  sideOf,
  type ImportedGame,
  type TimeControl,
} from './shared';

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

/** Asks Lichess for the latest games of a player. An empty list: the player has none. */
export async function fetchLichessGames(
  typedName: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<ImportedGame[]> {
  const name = playerName(typedName);
  const url = `https://lichess.org/api/games/user/${name}?max=${LIST_LENGTH}&opening=true&pgnInJson=true`;
  return parseLichessGames(await ask(url, 'application/x-ndjson', signal), name);
}
