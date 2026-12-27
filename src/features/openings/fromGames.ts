// The openings of the learner's own games: those that were played here or brought from Chess.com,
// Lichess or a file, as far as it is known which side was the learner's.
import { parseGame, type Color, type OpeningBook } from '@/chess';
import { CATALOGUE, openingOfGame } from '@/content/openings/catalogue';
import { learnerOf, outcomeFor, type StoredGame } from '@/storage';

export interface PlayedOpening {
  side: Color;
  games: number;
  won: number;
  lost: number;
  /** The opening of ours that these games went into; null when there is none yet. */
  id: string | null;
  /** The name of the opening book, for those that are not ours. */
  family: string | null;
}

/** So many of the last games are looked at. */
const LATEST = 60;
/** The moves of each side that make an opening. */
const MOVES = 7;
/** Once is chance. */
const OFTEN = 2;

/**
 * The PGN cut after the first moves: reading a whole game takes a hundred times longer, and it
 * is only the beginning that counts.
 */
export function beginningOf(pgn: string): string {
  const text = pgn.replace(/^\s*\[\w+\s+"(?:[^"\\]|\\.)*"\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ');
  const end = new RegExp(`(?:^|\\s)${MOVES + 1}\\.`).exec(text)?.index;
  return `${text.slice(0, end).trim()} *`;
}

/** The positions of the first moves of a game; none for a game from another position. */
export function openingFens({ pgn }: StoredGame): string[] {
  if (/^\s*\[(?:FEN|SetUp)\s/m.test(pgn)) return [];
  return parseGame(beginningOf(pgn))?.moves.map(({ fen }) => fen) ?? [];
}

/** 'Sicilian Defense' of 'Sicilian Defense: Najdorf Variation'. */
const familyOf = (name: string) => name.split(/[:,]/)[0].trim();

/**
 * What the learner plays often, most often first, each side by itself. `games` come newest first.
 * `known`: the openings that can be shown. Without the book, games outside ours are left out.
 */
export function openingsOf(
  games: StoredGame[],
  book: OpeningBook | null,
  known: (id: string) => boolean,
): PlayedOpening[] {
  const found = new Map<string, PlayedOpening>();
  for (const game of games.slice(0, LATEST)) {
    const side = learnerOf(game);
    if (!side) continue;
    const fens = openingFens(game);
    const entry = openingOfGame(fens, side, known);
    const name = entry ? null : book?.lastNamed(fens)?.name;
    if (!entry && !name) continue;
    const family = name ? familyOf(name) : null;
    const key = `${side} ${entry?.id ?? family}`;
    const row = found.get(key) ?? {
      side,
      games: 0,
      won: 0,
      lost: 0,
      id: entry?.id ?? null,
      family,
    };
    row.games += 1;
    const outcome = outcomeFor(game.result, side);
    if (outcome === 'won') row.won += 1;
    if (outcome === 'lost') row.lost += 1;
    found.set(key, row);
  }
  const order = (id: string | null) => CATALOGUE.findIndex((entry) => entry.id === id);
  return [...found.values()]
    .filter((row) => row.games >= OFTEN)
    .sort((a, b) => b.games - a.games || order(a.id) - order(b.id));
}
