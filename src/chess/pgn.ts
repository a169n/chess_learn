// Reading games in PGN. The text is cut into tokens here, because real files hold things
// that the parser of chess.js stops at (a byte order mark, quotes inside a tag, two comments
// in a row); the moves themselves are read and played by chess.js.
//
// '@/chess' offers `splitPgn` and `parseGame`. `readGame` also keeps the comments, for the
// game tree in tree.ts.
import { loadChess, normalizeFen, positionStatus, START_FEN, toMoveResult } from './rules';
import type { MoveResult } from './types';

type Token =
  | { kind: 'tag'; at: number; name: string; value: string }
  | { kind: 'comment'; at: number; text: string }
  | { kind: 'variation'; at: number }
  | { kind: 'word'; at: number; text: string };

// [Name "value"], where the value may hold \" and \\. Names are letters, digits and
// underscores by the standard; any other run of characters is read as a name as well.
const TAG = /\[\s*([^\s"[\]]+)\s*"((?:[^"\\\r\n]|\\.)*)"\s*\]/y;
// The same for a value whose quotes were not escaped: it runs to the last quote on the line.
const LOOSE_TAG = /\[\s*([^\s"[\]]+)\s*"([^\r\n]*)"\s*\]/y;

function readTag(text: string, at: number): { name: string; value: string; end: number } | null {
  for (const pattern of [TAG, LOOSE_TAG]) {
    pattern.lastIndex = at;
    const match = pattern.exec(text);
    if (match) {
      return { name: match[1], value: match[2].replace(/\\(.)/g, '$1'), end: pattern.lastIndex };
    }
  }
  return null;
}

function endOfLine(text: string, from: number): number {
  const end = text.indexOf('\n', from);
  return end === -1 ? text.length : end;
}

function isAtLineStart(text: string, at: number): boolean {
  return text.slice(text.lastIndexOf('\n', at - 1) + 1, at).trim() === '';
}

/** The index just after the variation that opens at `start`, however deep it nests. */
function skipVariation(text: string, start: number): number {
  let depth = 0;
  let i = start;
  while (i < text.length) {
    const char = text[i];
    if (char === '{') {
      const end = text.indexOf('}', i);
      if (end === -1) return text.length;
      i = end;
    } else if (char === ';') {
      i = endOfLine(text, i);
    } else if (char === '(') {
      depth += 1;
    } else if (char === ')') {
      depth -= 1;
      if (depth === 0) return i + 1;
    } else if (char === '[' && isAtLineStart(text, i) && readTag(text, i)) {
      // The variation was never closed and the next game begins here.
      return i;
    }
    i += 1;
  }
  return text.length;
}

function* tokens(text: string): Generator<Token> {
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    const at = i;
    if (/\s/.test(char)) {
      i += 1;
    } else if (char === '%' && (i === 0 || text[i - 1] === '\n')) {
      // A line that starts with a percent sign is not part of the game.
      i = endOfLine(text, i);
    } else if (char === '{') {
      const end = text.indexOf('}', i);
      const stop = end === -1 ? text.length : end;
      yield { kind: 'comment', at, text: text.slice(i + 1, stop) };
      i = stop + 1;
    } else if (char === ';') {
      const stop = endOfLine(text, i);
      yield { kind: 'comment', at, text: text.slice(i + 1, stop) };
      i = stop;
    } else if (char === '(') {
      i = skipVariation(text, i);
      yield { kind: 'variation', at };
    } else {
      const tag = char === '[' ? readTag(text, i) : null;
      if (tag) {
        yield { kind: 'tag', at, name: tag.name, value: tag.value };
        i = tag.end;
      } else {
        // A word runs to the next white space, comment or variation.
        let end = i + 1;
        while (end < text.length && !/[\s{}();]/.test(text[end])) end += 1;
        yield { kind: 'word', at, text: text.slice(i, end) };
        i = end;
      }
    }
  }
}

const RESULTS = ['1-0', '0-1', '1/2-1/2', '*'];

/** The result a word stands for, also when written with a dash or a fraction sign; else null. */
function resultOf(word: string): string | null {
  const plain = word.replace(/[\u2010-\u2015\u2212]/g, '-').replaceAll('\u00bd', '1/2');
  return RESULTS.includes(plain) ? plain : null;
}

/**
 * The move in a word of the move text: null for a word that is no move (a move number,
 * '$1', '!?', '+=', 'e.p.') and `false` for a pass, which no game of chess can contain.
 */
function moveOf(word: string): string | null | false {
  if (/^\d+$/.test(word)) return null;
  // A move number may be written against its move: '1.e4', '1...e5'.
  const text = word.replace(/^\d+(?:\.|\u2026)+/, '');
  if (text === '--' || text === 'Z0') return false;
  if (/^(?:\.+|\u2026+|\$\d+|[!?]+|[-+=/\u00b1\u2213\u221e\u2a72\u2a71]+|e\.?p\.?)?$/i.test(text)) {
    return null;
  }
  return text;
}

/**
 * Cuts a PGN text into its games, one string for each. A game ends where the next tag
 * section begins or, for games without tags, after its result.
 */
export function splitPgn(text: string): string[] {
  if (typeof text !== 'string') return [];
  return [...cutGames(text)].filter((game) => game !== null);
}

/** How long `splitPgnInSteps` works before it lets the page answer, in milliseconds. */
const STEP = 12;

/**
 * The same for a text that may be long: a file of thousands of games takes a phone seconds,
 * and in between the page goes on answering. Rejects with an `AbortError` after `signal` was
 * aborted.
 */
export async function splitPgnInSteps(text: string, signal?: AbortSignal): Promise<string[]> {
  const games: string[] = [];
  let pause = performance.now() + STEP;
  for (const game of cutGames(text)) {
    if (game !== null) games.push(game);
    if (performance.now() < pause) continue;
    await new Promise((resolve) => setTimeout(resolve));
    if (signal?.aborted) throw new DOMException('The reading was stopped', 'AbortError');
    pause = performance.now() + STEP;
  }
  return games;
}

/** The games of a text one by one, with a `null` now and then while one is being read. */
function* cutGames(text: string): Generator<string | null> {
  let start = 0;
  let hasMoves = false;
  let hasResult = false;
  let read = 0;
  const cut = (at: number) => {
    const game = text.slice(start, at).trim();
    start = at;
    hasMoves = false;
    hasResult = false;
    return game || null;
  };
  for (const token of tokens(text)) {
    read += 1;
    if (read % 256 === 0) yield null;
    if (token.kind === 'comment') continue;
    if (token.kind === 'tag') {
      if (hasMoves || hasResult) yield cut(token.at);
    } else {
      if (hasResult) yield cut(token.at);
      if (token.kind === 'word' && resultOf(token.text)) hasResult = true;
      else hasMoves = true;
    }
  }
  yield cut(text.length);
}

/** A game with everything the game tree keeps. `parseGame` gives the public part of it. */
export interface GameRecord {
  headers: Record<string, string>;
  startFen: string;
  /** A comment in front of the first move. */
  comment?: string;
  moves: { move: MoveResult; comment?: string }[];
  result: string;
}

/** The result where mate or stalemate has ended the game; else '*'. */
function resultOnBoard(fen: string): string {
  const { isCheckmate, isStalemate, turn } = positionStatus(fen);
  if (isCheckmate) return turn === 'w' ? '0-1' : '1-0';
  return isStalemate ? '1/2-1/2' : '*';
}

function joinComments(earlier: string | undefined, text: string): string | undefined {
  const comment = [earlier, text.replace(/\s+/g, ' ').trim()].filter(Boolean).join(' ');
  return comment || undefined;
}

/**
 * Reads the first game of a PGN text: its tags, the moves of its main line with the
 * comments after them, and its result. null when the text is not a game that can be played
 * through: an unreadable or illegal move, a starting position that is not legal, no game.
 */
export function readGame(pgn: string): GameRecord | null {
  const [text] = splitPgn(pgn);
  if (text === undefined) return null;

  const headers: Record<string, string> = {};
  const words: string[] = [];
  const comments: (string | undefined)[] = [undefined]; // comments[n] follows move n
  let marker: string | null = null;
  for (const token of tokens(text)) {
    if (token.kind === 'tag') {
      headers[token.name] = token.value;
    } else if (token.kind === 'comment') {
      comments[words.length] = joinComments(comments[words.length], token.text);
    } else if (token.kind === 'word') {
      marker = resultOf(token.text);
      if (marker) break;
      const move = moveOf(token.text);
      if (move === false) return null;
      if (move) words.push(move);
    }
  }
  if (Object.keys(headers).length === 0 && words.length === 0 && !marker) return null;

  const fenTag = Object.keys(headers).find((name) => name.toLowerCase() === 'fen');
  const startFen = fenTag ? normalizeFen(headers[fenTag]) : START_FEN;
  const chess = startFen ? loadChess(startFen) : null;
  if (!startFen || !chess) return null;

  const moves: GameRecord['moves'] = [];
  for (const [index, word] of words.entries()) {
    try {
      // Not strict: files write '0-0', 'Nge7' where 'Ne7' would do, 'e2e4'.
      const made = chess.move(word);
      // Given 'a7a8', chess.js would quietly promote to a knight.
      if (made.promotion && !new RegExp(`${made.to}\\W*${made.promotion}`, 'i').test(word)) {
        return null;
      }
      moves.push({ move: toMoveResult(made), comment: comments[index + 1] });
    } catch {
      return null;
    }
  }

  // The Result tag and the end of the moves should agree; where they do not, a real
  // result counts for more than '*', which only says the game is unfinished.
  const tagged = headers.Result === undefined ? null : resultOf(headers.Result);
  const written = tagged && tagged !== '*' ? tagged : (marker ?? tagged ?? '*');
  const result = written === '*' ? resultOnBoard(moves.at(-1)?.move.fen ?? startFen) : written;
  return { headers, startFen, comment: comments[0], moves, result };
}

export interface ParsedGame {
  /** The tags as the PGN gives them. */
  headers: Record<string, string>;
  /**
   * The position the game starts from: that of the FEN tag when there is one. It is
   * written as `normalizeFen` writes it, not as the tag has it; `headers` keeps the tag.
   */
  startFen: string;
  /** The main line. */
  moves: MoveResult[];
  /** '1-0', '0-1', '1/2-1/2' or '*'. */
  result: string;
}

/**
 * Reads one game: tags, main line and result. Comments, variations and annotations are
 * skipped. Of several games only the first is read; use `splitPgn` to get each.
 * null when the text is not a game or one of its moves is not legal.
 */
export function parseGame(pgn: string): ParsedGame | null {
  const game = readGame(pgn);
  if (!game) return null;
  return {
    headers: game.headers,
    startFen: game.startFen,
    moves: game.moves.map(({ move }) => move),
    result: game.result,
  };
}
