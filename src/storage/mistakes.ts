// The learner's own mistakes as puzzles: one row for each position. It is kept in localStorage, as
// the openings are and for the same reasons (openings.ts), and is part of a backup and of a reset.
//
// A row needs nothing of the game it is from: it outlives it. How a mistake becomes a row is in
// src/mistakes, how a row becomes a puzzle in src/features/puzzles/mistakes.
//
// A puzzle comes back 3 days after it was solved without a mistake or a hint, and then after 10;
// the third time it is learnt. Anything else brings it back tomorrow, from the start.
import { useSyncExternalStore } from 'react';
import type { Color, PieceSymbol, Square } from '@/chess';
import { isCount, isDate, isObject } from './checks';
import { dayAfter } from './openings';

/** What there is to do in it. */
export type MistakeGoal =
  | { kind: 'mate'; moves: number }
  | { kind: 'win'; piece: PieceSymbol }
  /** The right moves win different pieces. */
  | { kind: 'piece' }
  /** A rook for a knight or a bishop. */
  | { kind: 'exchange' }
  | { kind: 'material' }
  /** The opponent has just taken this piece, and the best is to get as much back. */
  | { kind: 'retake'; piece: PieceSymbol }
  | { kind: 'promote' }
  /** `many`: other pieces of the learner's are attacked, too. */
  | { kind: 'save'; piece: PieceSymbol; square: Square; many: boolean }
  | { kind: 'stop-mate' };

/** The puzzle itself, as it was found. Moves are in UCI. */
export interface MistakePuzzle {
  /** The position to solve, as `epdOf` writes it: the same position is the same puzzle. */
  id: string;
  /**
   * `find`: the better move in place of the learner's. `punish`: the opponent's answer to it; the
   * learner has the opponent's side.
   */
  ask: 'find' | 'punish';
  /** The position before the move that plays itself, and that move with the solution behind it. */
  fen: string;
  moves: string[];
  /** The moves that go on behind the solution, until there is what was promised. */
  rest: string[];
  /** Every right first move, and those that are good and not the best. */
  right: string[];
  near: string[];
  /** What was played there in the game; null where there was nothing. */
  played: string | null;
  /** The best answer to it, and how that goes on. */
  reply: string[];
  goal: MistakeGoal;
}

/** Where a mistake was made: the game, and how many of its moves had been played with it. */
export type MistakePlace = [game: string, ply: number];

export interface Mistake extends MistakePuzzle {
  /** The newest first, at most three. */
  games: MistakePlace[];
  /** How often in a row it went without a mistake or a hint. */
  clean: number;
  tries: number;
  /** The first moment of the day it comes back; null when it was never tried, or is learnt. */
  dueAt: number | null;
  triedAt: number | null;
  /** When the game was played, or saved: what is new comes in this order. */
  madeAt: number;
  /** It has counted for the level and the rank. That happens once. */
  counted: boolean;
  /** The learner does not want to see it any more. */
  away: boolean;
}

export interface MistakeBook {
  rows: Mistake[];
  /** The games that were looked at, each with the side: 'w lichess:lkJHPrYa'. */
  looked: string[];
  /** What is known of rows that had to go: they are not made again, or do not count again. */
  gone: Record<string, 'away' | 'counted'>;
}

const KEY = 'cl.mistakes.v1';
const MOST_ROWS = 300;
const MOST_LOOKED = 500;
const MOST_GONE = 500;
const MOST_PLACES = 3;

/** The days until it comes back, by how often in a row it went well. */
const DAYS = [1, 3, 10];
/** So often in a row, and it is learnt. */
export const LEARNT = DAYS.length;

export const isLearnt = ({ clean }: Pick<Mistake, 'clean'>): boolean => clean >= LEARNT;

/** Whether it can be asked now: it is new, or its day has come. */
export const isWaiting = (row: Mistake, now: number): boolean =>
  !row.away && !isLearnt(row) && (row.dueAt === null || row.dueAt <= now);

/** The row after the first answer of a try. `isClean`: right, and without a hint. */
export function afterTry(row: Mistake, isClean: boolean, now: number): Mistake {
  const next = { ...row, tries: row.tries + 1, triedAt: now };
  if (!isClean) return { ...next, clean: 0, dueAt: dayAfter(now, DAYS[0]) };
  // Before its day it is practice, and does not come later because of it.
  if (!isWaiting(row, now)) return next;
  const clean = row.clean + 1;
  return { ...next, clean, dueAt: clean >= LEARNT ? null : dayAfter(now, DAYS[clean]) };
}

// --- The book ---

const NOTHING: MistakeBook = { rows: [], looked: [], gone: {} };

export const lookedKey = (game: string, side: Color): string => `${side} ${game}`;

/**
 * At most `MOST_ROWS`: what is learnt goes first, then what was put away, then what was never tried,
 * the oldest before the others. `fresh`: what has just been found stays, however old its game is: it
 * was asked for now, and its game is not looked at again.
 */
function trimmed({ rows, looked, gone }: MistakeBook, fresh = new Set<string>()): MistakeBook {
  const kept = new Set(rows);
  const left = { ...gone };
  if (rows.length > MOST_ROWS) {
    const weight = (row: Mistake) => {
      if (isLearnt(row)) return 0;
      if (row.away) return 1;
      return row.tries > 0 || fresh.has(row.id) ? 3 : 2;
    };
    const order = [...rows].sort((a, b) => weight(a) - weight(b) || a.madeAt - b.madeAt);
    for (const row of order.slice(0, rows.length - MOST_ROWS)) {
      kept.delete(row);
      if (row.away) left[row.id] = 'away';
      else if (row.counted) left[row.id] = 'counted';
    }
  }
  return {
    rows: rows.filter((row) => kept.has(row)),
    looked: looked.slice(-MOST_LOOKED),
    gone: Object.fromEntries(Object.entries(left).slice(-MOST_GONE)),
  };
}

export type FoundMistake = MistakePuzzle & { ply: number };

/** The book after a game was looked at. The same mistake in another game brings back what was learnt. */
export function withGame(
  book: MistakeBook,
  game: { id: string; side: Color; at: number },
  found: FoundMistake[],
  now: number,
): MistakeBook {
  // The learner has one side in a game. Where it was only chosen in the review, and is now the other
  // one, what was never tried goes again.
  const wrongKey = lookedKey(game.id, game.side === 'w' ? 'b' : 'w');
  const wasWrong = book.looked.includes(wrongKey);
  const isWrong = (row: Mistake) =>
    wasWrong && row.tries === 0 && row.games.length === 1 && row.games[0][0] === game.id;
  const rows = new Map(book.rows.filter((row) => !isWrong(row)).map((row) => [row.id, row]));
  const gone = { ...book.gone };
  for (const { ply, ...puzzle } of found) {
    const { id } = puzzle;
    if (gone[id] === 'away') continue;
    const before = rows.get(id);
    const place: MistakePlace = [game.id, ply];
    if (!before) {
      rows.set(id, {
        ...puzzle,
        ...{ games: [place], clean: 0, tries: 0, dueAt: null, triedAt: null, madeAt: game.at },
        ...{ counted: gone[id] === 'counted', away: false },
      });
      delete gone[id];
      continue;
    }
    if (before.games.some(([each]) => each === game.id)) continue;
    const games = [place, ...before.games].slice(0, MOST_PLACES);
    const madeAt = Math.max(before.madeAt, game.at);
    const again = isLearnt(before) && !before.away && { clean: 0, dueAt: dayAfter(now, 0) };
    rows.set(id, { ...before, games, madeAt, ...again });
  }
  const key = lookedKey(game.id, game.side);
  const looked = [...book.looked.filter((each) => each !== key && each !== wrongKey), key];
  return trimmed({ rows: [...rows.values()], looked, gone }, new Set(found.map(({ id }) => id)));
}

// --- Reading and writing ---

const isMove = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(value);
const isPiece = (value: unknown): value is PieceSymbol =>
  typeof value === 'string' && /^[pnbrqk]$/.test(value);

function goalFrom(value: unknown): MistakeGoal | null {
  if (!isObject(value)) return null;
  const { kind, moves, piece, square, many } = value;
  switch (kind) {
    case 'mate':
      return isCount(moves) && moves > 0 ? { kind, moves } : null;
    case 'win':
    case 'retake':
      return isPiece(piece) ? { kind, piece } : null;
    case 'save':
      return isPiece(piece) && typeof square === 'string' && /^[a-h][1-8]$/.test(square)
        ? { kind, piece, square, many: many === true }
        : null;
    case 'piece':
    case 'exchange':
    case 'material':
    case 'promote':
    case 'stop-mate':
      return { kind };
    default:
      return null;
  }
}

/** Moves are written with a space between them: half the room of a list. */
function movesFrom(value: unknown): string[] | null {
  if (typeof value !== 'string') return null;
  const moves = value === '' ? [] : value.split(' ');
  return moves.every(isMove) ? moves : null;
}

const LISTS = ['moves', 'rest', 'right', 'near', 'reply'] as const;

function rowFrom(value: unknown): Mistake | null {
  if (!isObject(value)) return null;
  const { id, ask, fen, clean, tries, dueAt, triedAt, madeAt, counted, away } = value;
  const [moves, rest, right, near, reply] = LISTS.map((key) => movesFrom(value[key]));
  const goal = goalFrom(value.goal);
  const played = value.played ?? null;
  if (typeof id !== 'string' || typeof fen !== 'string') return null;
  if ((ask !== 'find' && ask !== 'punish') || !goal) return null;
  if (!moves || !rest || !right || !near || !reply) return null;
  // The move that plays itself, and then the learner has the last word.
  if (moves.length < 2 || moves.length % 2 !== 0) return null;
  if (played !== null && !isMove(played)) return null;
  if (!isCount(clean) || !isCount(tries) || !isDate(madeAt)) return null;
  if ((dueAt !== null && !isDate(dueAt)) || (triedAt !== null && !isDate(triedAt))) return null;
  if (typeof counted !== 'boolean' || typeof away !== 'boolean') return null;
  if (!Array.isArray(value.games)) return null;
  const games = (value.games as unknown[]).filter(
    (place): place is MistakePlace =>
      Array.isArray(place) && typeof place[0] === 'string' && isCount(place[1]),
  );
  return {
    ...{ id, ask, fen, moves, rest, right, near, played, reply, goal },
    ...{ games: games.slice(0, MOST_PLACES), clean, tries, dueAt, triedAt, madeAt, counted, away },
  };
}

/** The book as JSON has it: the same, with every list of moves as one text. */
export type StoredMistakes = Omit<MistakeBook, 'rows'> & { rows: Record<string, unknown>[] };

export function toStoredMistakes({ rows, looked, gone }: MistakeBook): StoredMistakes {
  return {
    rows: rows.map((row) => ({
      ...row,
      ...{ moves: row.moves.join(' '), rest: row.rest.join(' ') },
      ...{ right: row.right.join(' '), near: row.near.join(' '), reply: row.reply.join(' ') },
    })),
    looked,
    gone,
  };
}

/**
 * The book out of what JSON has held; null when it has another shape. `isStrict`: a single row that
 * is damaged spoils it, as in a backup. Otherwise that row is left out.
 */
export function mistakesFrom(value: unknown, isStrict = false): MistakeBook | null {
  if (!isObject(value) || !Array.isArray(value.rows)) return null;
  const read = (value.rows as unknown[]).map(rowFrom);
  if (isStrict && read.includes(null)) return null;
  const rows = new Map(read.flatMap((row) => (row ? [[row.id, row]] : [])));
  const looked = Array.isArray(value.looked) ? (value.looked as unknown[]) : [];
  const gone = isObject(value.gone) ? Object.entries(value.gone) : [];
  return trimmed({
    rows: [...rows.values()],
    looked: looked.filter((key): key is string => typeof key === 'string'),
    gone: Object.fromEntries(
      gone.flatMap(([id, why]) => (why === 'away' || why === 'counted' ? [[id, why]] : [])),
    ),
  });
}

function parse(text: string | null): MistakeBook {
  try {
    return mistakesFrom(JSON.parse(text ?? 'null')) ?? NOTHING;
  } catch {
    return NOTHING;
  }
}

// The text that was read last and what it says: a component that asks twice gets the same object.
let lastText: string | null = null;
let book: MistakeBook = NOTHING;
/** Where the browser keeps nothing the book lives as long as the page. */
let isKept = true;

export function mistakeBook(): MistakeBook {
  if (!isKept) return book;
  let text: string | null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    isKept = false;
    return book;
  }
  if (text !== lastText) {
    lastText = text;
    book = parse(text);
  }
  return book;
}

/** Whether another page of the site will find the book. It is known once it was written. */
export const areMistakesKept = (): boolean => isKept;

const listeners = new Set<() => void>();

/** Puts this book in the place of the one that is saved; null for none. */
export function replaceMistakes(next: MistakeBook | null): void {
  book = next ?? NOTHING;
  try {
    lastText = next ? JSON.stringify(toStoredMistakes(next)) : null;
    if (lastText === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, lastText);
    isKept = true;
  } catch {
    isKept = false;
  }
  for (const listener of listeners) listener();
}

/** A game has been looked at. */
export function noteGame(
  game: { id: string; side: Color; at: number },
  found: FoundMistake[],
  now = Date.now(),
): void {
  replaceMistakes(withGame(mistakeBook(), game, found, now));
}

function change(id: string, how: (row: Mistake) => Mistake): Mistake | null {
  const before = mistakeBook();
  let changed: Mistake | null = null;
  const rows = before.rows.map((row) => (row.id === id ? (changed = how(row)) : row));
  if (changed) replaceMistakes({ ...before, rows });
  return changed;
}

/**
 * The first answer of a try. `counts`: it has gone without a mistake or a hint for the first time,
 * and so is one more solved puzzle. null: the row is gone.
 */
export function noteTry(
  id: string,
  isClean: boolean,
  now = Date.now(),
): { row: Mistake; counts: boolean } | null {
  let counts = false;
  const row = change(id, (before) => {
    counts = isClean && !before.counted;
    return { ...afterTry(before, isClean, now), counted: before.counted || counts };
  });
  return row && { row, counts };
}

export function putAway(id: string, away: boolean): void {
  change(id, (row) => ({ ...row, away }));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab, and this page when it comes back from the browser's memory.
  window.addEventListener('storage', listener);
  window.addEventListener('pageshow', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
    window.removeEventListener('pageshow', listener);
  };
}

export function useMistakes(): MistakeBook {
  return useSyncExternalStore(subscribe, mistakeBook);
}
