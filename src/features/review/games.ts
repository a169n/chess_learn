// The games a review can start from: text that was pasted, a file, a game from a list. Each
// becomes a `StoredGame`, so that a review has an address (`?game=<id>`) and can be opened
// again. No DOM.
import { hashEpd, parseGame, splitPgn } from '@/chess';
import type { Color } from '@/chess';
import type { Lang } from '@/i18n/config';
import type { StoredGame } from '@/storage';
import { pgnTag } from './imports';
import type { ImportedGame } from './imports';

/** Whose moves a review is about. */
export type ReviewSide = Color | 'both';

/** Longer text is a database, not a few games: reading it would hold the page up. */
export const MAX_PGN_LENGTH = 5_000_000;

export type PgnText =
  | { kind: 'empty' | 'too-long' | 'unreadable' | 'no-moves' }
  | { kind: 'one'; pgn: string }
  /** The games as text, still unread: any of them may turn out to be unreadable. */
  | { kind: 'several'; games: string[] };

/** What a text that should be PGN holds. */
export function readPgnText(text: string): PgnText {
  if (text.length > MAX_PGN_LENGTH) return { kind: 'too-long' };
  if (text.trim() === '') return { kind: 'empty' };
  const games = splitPgn(text);
  if (games.length > 1) return { kind: 'several', games };
  const [pgn] = games;
  const game = pgn === undefined ? null : parseGame(pgn);
  if (!game) return { kind: 'unreadable' };
  return game.moves.length === 0 ? { kind: 'no-moves' } : { kind: 'one', pgn };
}

/**
 * The text of a PGN file. It should be UTF-8; many older files are in the one-byte encoding
 * of the country they come from, and the language of the page tells which one is likely.
 */
export function decodePgn(data: ArrayBuffer, lang: Lang): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    return new TextDecoder(lang === 'ru' ? 'windows-1251' : 'windows-1252').decode(data);
  }
}

/** A name from a tag; empty where the PGN says it is not known. */
const known = (name: string | undefined) => (name && !/^[?\s]*$/.test(name) ? name.trim() : '');

/** What a list shows of a game, read from its tags without playing it through. */
export function tagsOf(pgn: string): {
  white: string;
  black: string;
  result: string;
  date: string | undefined;
  event: string;
} {
  return {
    white: known(pgnTag(pgn, 'White')),
    black: known(pgnTag(pgn, 'Black')),
    result: pgnTag(pgn, 'Result') ?? '*',
    date: pgnTag(pgn, 'Date'),
    event: known(pgnTag(pgn, 'Event')),
  };
}

/**
 * How many moves a game has, a move of each side counted as one. For a list: the text is
 * only looked through, not played.
 */
export function moveCountOf(pgn: string): number {
  let text = pgn
    .replace(/^\s*\[.*\]\s*$/gm, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/;.*$/gm, ' ');
  // Side lines, the innermost ones first.
  for (let before = ''; before !== text;) {
    before = text;
    text = text.replace(/\([^()]*\)/g, ' ');
  }
  const move = /^(?:\d+\.+)?(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O|0-0)/;
  const plies = text.split(/\s+/).filter((word) => move.test(word)).length;
  return Math.ceil(plies / 2);
}

/** A game from its PGN, to be saved. The same game always gets the same id. null: not a game. */
export function storedFromPgn(pgn: string, now: number): StoredGame | null {
  const game = parseGame(pgn);
  if (!game) return null;
  const white = known(game.headers.White);
  const black = known(game.headers.Black);
  const moves = game.moves.map((move) => move.uci).join(' ');
  const identity = [game.startFen, moves, white, black, game.headers.Date ?? ''].join('|');
  // Two hashes of 32 bits: one alone could give two games of a large collection one id.
  const backwards = [...identity].reverse().join('');
  const id = `pgn:${hashEpd(identity).toString(36)}${hashEpd(backwards).toString(36)}`;
  return { id, pgn, white, black, result: game.result, source: 'pgn', createdAt: now };
}

export function storedFromImport(game: ImportedGame, now: number): StoredGame {
  const { id, pgn, white, black, result, source, learner } = game;
  const meta = learner ? { learner: learner === 'w' ? 'white' : 'black' } : undefined;
  return { id, pgn, white, black, result, source, createdAt: now, ...(meta && { meta }) };
}

/** The side the learner had, where the game says so. The play page writes it the same way. */
export function learnerOf(game: StoredGame): Color | null {
  if (game.meta?.learner === 'white') return 'w';
  return game.meta?.learner === 'black' ? 'b' : null;
}

/** Whose moves the review of a game is about: as it was last chosen, or the learner's own. */
export function sideOfReview(game: StoredGame): ReviewSide {
  const chosen = game.meta?.reviewSide;
  if (chosen === 'w' || chosen === 'b' || chosen === 'both') return chosen;
  return learnerOf(game) ?? 'both';
}

export type Outcome = 'won' | 'lost' | 'draw' | 'unfinished';

/** How a game ended for one side. */
export function outcomeFor(result: string, side: Color): Outcome {
  if (result === '1/2-1/2') return 'draw';
  if (result !== '1-0' && result !== '0-1') return 'unfinished';
  return (result === '1-0') === (side === 'w') ? 'won' : 'lost';
}

const LOCALE: Record<Lang, string> = { en: 'en-GB', ru: 'ru-RU' };

/** A moment as a day, in the time of the learner. */
export function dayText(date: Date, lang: Lang): string {
  return date.toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric' });
}

/** A moment as a day and a time, with the year where it is not that of `now`. */
export function momentText(date: Date, lang: Lang, now = new Date()): string {
  return date.toLocaleString(LOCALE[lang], {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** The date of a PGN ('2024.03.09') for the reader; the year alone when no more is known. */
export function dayOf(tag: string | undefined, lang: Lang): string | null {
  const [, year, month, day] = /^(\d{4})\.(\d\d|\?\?)\.(\d\d|\?\?)$/.exec(tag ?? '') ?? [];
  if (year === undefined) return null;
  // Built from its parts, so that it is the same day in every time zone.
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const exists = date.getMonth() === Number(month) - 1 && date.getDate() === Number(day);
  return exists ? dayText(date, lang) : year;
}
