// Games as a list shows them, wherever they are from: a site, or the PGN texts of a file.
// A PGN says a good deal in its tags, and those of Lichess and Chess.com also which game it
// is: such a game is the same one here whether it came as a file or from the site. No DOM.
import type { Color } from '@/chess';
import type { StoredGame } from '@/storage';
import { known, storedFromPgn, storedFromImport } from './pgnGames';
import { newestFirst, readTimeControl, sideOf, type TimeControl } from './shared';

export interface ListedGame {
  /** Unique in its list; for a game of one of the two sites its id everywhere. */
  id: string;
  source: 'pgn' | 'lichess' | 'chesscom';
  pgn: string;
  /** Empty where the name is not known. */
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  /** The side of the learner, where it is known. */
  learner: Color | null;
  /** '1-0', '0-1', '1/2-1/2' or '*'. */
  result: string;
  /** In milliseconds; null where only the PGN date is known, or nothing. */
  playedAt: number | null;
  /** The date as the PGN has it ('2024.03.09'), for a game without `playedAt`. */
  date?: string;
  event?: string;
  timeControl: TimeControl | null;
}

/** The tags at the head of a PGN. The moves are not looked at. */
function tagsAtHead(pgn: string): Record<string, string> {
  const tags: Record<string, string> = {};
  const line = /[^\S\r\n]*(?:\[(\w+) "(.*)"\][^\S\r\n]*)?(?:\r?\n|$)/y;
  while (line.lastIndex < pgn.length) {
    const match = line.exec(pgn);
    if (!match) break;
    if (match[1]) tags[match[1]] ??= match[2].replace(/\\(.)/g, '$1');
  }
  return tags;
}

/** A day and a time of the PGN, which both sites write in UTC. */
function momentOf(day: string | undefined, time: string | undefined): number | null {
  if (!day || !time) return null;
  const moment = Date.parse(`${day.replaceAll('.', '-')}T${time}Z`);
  return Number.isNaN(moment) ? null : moment;
}

const rating = (text: string | undefined) => (/^\d+$/.test(text ?? '') ? Number(text) : undefined);

interface ReadGame extends ListedGame {
  /** One of standard chess, the only kind that can be opened here. */
  isChess: boolean;
}

function readGame(pgn: string, index: number): ReadGame {
  const tags = tagsAtHead(pgn);
  // Chess.com gives the link in a tag of its own, Lichess as the place of the game.
  const chesscom = /chess\.com\/.*\/([\w-]+)$/.exec(tags.Link ?? '')?.[1];
  const lichess = /lichess\.org\/(?:game\/)?(\w{8})/.exec(tags.Site ?? '')?.[1];
  const site =
    (chesscom && { id: `chesscom:${chesscom}`, source: 'chesscom' as const }) ||
    (lichess && { id: `lichess:${lichess}`, source: 'lichess' as const });
  return {
    ...(site || { id: String(index), source: 'pgn' as const }),
    isChess: !tags.Variant || /^(?:standard|chess|from position)$/i.test(tags.Variant),
    pgn,
    white: known(tags.White),
    black: known(tags.Black),
    whiteRating: rating(tags.WhiteElo),
    blackRating: rating(tags.BlackElo),
    learner: null,
    result: tags.Result ?? '*',
    // As the sites' own lists have it: Chess.com the end of the game, Lichess its beginning.
    playedAt: site
      ? (momentOf(tags.EndDate, tags.EndTime) ?? momentOf(tags.UTCDate, tags.UTCTime))
      : null,
    date: tags.Date,
    event: known(tags.Event),
    timeControl: readTimeControl(tags.TimeControl ?? ''),
  };
}

/** A name as the game writes it. */
const nameOf = (game: ListedGame, name: string) =>
  sideOf(name, game.white, game.black) === 'w' ? game.white : game.black;

/** With fewer games than this, a name that is in all of them may be anybody's. */
const ENOUGH = 3;

/** Whose games these are: one of `names`, or the only one who played in all of them. */
function ownerOf(games: ListedGame[], names: string[]): string | null {
  for (const name of names) {
    if (!name) continue;
    const own = games.filter((game) => sideOf(name, game.white, game.black));
    if (own.length * 2 > games.length) return nameOf(own[0], name);
  }
  if (games.length < ENOUGH) return null;
  const inAll = [games[0].white, games[0].black].filter(
    (name) => name && games.every((game) => sideOf(name, game.white, game.black)),
  );
  return inAll.length === 1 ? inAll[0] : null;
}

/**
 * The games of PGN texts, as a list shows them. `names` are those the learner may have: what
 * the list says of a result is then said for them. Games of other variants are left out;
 * `others` says how many. Where all say when they were played, the newest comes first.
 */
export function listGames(
  pgns: string[],
  names: string[] = [],
): { games: ListedGame[]; learner: string | null; others: number } {
  // Files that were put together may have a game twice.
  const byId = new Map<string, ListedGame>();
  const others = new Set<string>();
  for (const [index, pgn] of pgns.entries()) {
    const { isChess, ...game } = readGame(pgn, index);
    if (!isChess) others.add(game.id);
    else if (!byId.has(game.id)) byId.set(game.id, game);
  }
  let games = [...byId.values()];
  const learner = games.length > 0 ? ownerOf(games, names) : null;
  if (learner) {
    games = games.map((game) => ({ ...game, learner: sideOf(learner, game.white, game.black) }));
  }
  if (games.every((game) => game.playedAt !== null)) {
    games = newestFirst(games as (ListedGame & { playedAt: number })[]);
  }
  return { games, learner, others: others.size };
}

/** When a saved game was played, where it is one of the two sites that says so. */
export function playedAt(pgn: string): number | null {
  return readGame(pgn, 0).playedAt;
}

/** The player in the name of a file from Chess.com ('ChessCom_erik_202511.pgn'), or ''. */
export function nameInFile(file: string): string {
  return /^ChessCom_([\w-]+)_\d{6}/i.exec(file)?.[1] ?? '';
}

/** The game as it is saved with the learner's games. null: its moves cannot be read. */
export function storedFrom(game: ListedGame, now: number): StoredGame | null {
  const { source } = game;
  if (source === 'pgn') {
    const stored = storedFromPgn(game.pgn, now);
    return stored && { ...stored, ...withLearner(game.learner) };
  }
  return storedFromImport({ ...game, source }, now);
}

const withLearner = (learner: Color | null) =>
  learner && { meta: { learner: learner === 'w' ? 'white' : 'black' } };
