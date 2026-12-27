// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { StoredGame } from '@/storage';
import {
  MAX_PGN_LENGTH,
  dayOf,
  decodePgn,
  learnerOf,
  moveCountOf,
  momentText,
  outcomeFor,
  readPgnText,
  sideOfReview,
  storedFromImport,
  storedFromPgn,
  tagsOf,
} from './games';
import type { ImportedGame } from './imports';

const ONE =
  '[White "Anna"]\n[Black "Boris"]\n[Date "2024.03.09"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Ke7 3. Qxe5# 1-0';
const TWO = `${ONE}\n\n[White "Vera"]\n[Black "Gleb"]\n[Result "1/2-1/2"]\n\n1. d4 d5 1/2-1/2\n`;

describe('readPgnText', () => {
  test('nothing but white space is empty', () => {
    expect(readPgnText(' \n ')).toEqual({ kind: 'empty' });
  });

  test('one game, with or without tags', () => {
    expect(readPgnText(ONE)).toEqual({ kind: 'one', pgn: ONE });
    expect(readPgnText('1. e4 e5')).toEqual({ kind: 'one', pgn: '1. e4 e5' });
  });

  test('several games are given one by one', () => {
    const read = readPgnText(TWO);
    expect(read.kind).toBe('several');
    expect(read.kind === 'several' && read.games.map((pgn) => tagsOf(pgn).white)).toEqual([
      'Anna',
      'Vera',
    ]);
  });

  test('text that is no game, and a game with an illegal move, cannot be read', () => {
    expect(readPgnText('hello there')).toEqual({ kind: 'unreadable' });
    expect(readPgnText('1. e4 e5 2. Ke4')).toEqual({ kind: 'unreadable' });
    expect(readPgnText('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toEqual({
      kind: 'unreadable',
    });
  });

  test('a game without a move', () => {
    expect(readPgnText('[White "Anna"]\n\n*')).toEqual({ kind: 'no-moves' });
  });

  test('text that is too long is refused unread', () => {
    expect(readPgnText('x'.repeat(MAX_PGN_LENGTH + 1))).toEqual({ kind: 'too-long' });
  });
});

describe('decodePgn', () => {
  const bytes = (...values: number[]) => new Uint8Array(values).buffer;

  test('UTF-8, with and without a byte order mark', () => {
    expect(decodePgn(new TextEncoder().encode('Анна').buffer as ArrayBuffer, 'en')).toBe('Анна');
    expect(decodePgn(bytes(0xef, 0xbb, 0xbf, 0x65, 0x34), 'en')).toBe('e4');
  });

  test('older files: the usual encoding of the language', () => {
    expect(decodePgn(bytes(0xc0, 0xed, 0xed, 0xe0), 'ru')).toBe('Анна');
    expect(decodePgn(bytes(0x52, 0xe9, 0x74, 0x69), 'en')).toBe('Réti');
  });
});

describe('storedFromPgn', () => {
  test('keeps names and result, and gives the same game the same id', () => {
    const game = storedFromPgn(ONE, 5)!;
    expect(game).toMatchObject({
      pgn: ONE,
      white: 'Anna',
      black: 'Boris',
      result: '1-0',
      source: 'pgn',
      createdAt: 5,
    });
    expect(game.id).toMatch(/^pgn:/);
    expect(storedFromPgn(`${ONE}\n`, 9)!.id).toBe(game.id);
    expect(storedFromPgn(ONE.replace('Anna', 'Vera'), 5)!.id).not.toBe(game.id);
    expect(storedFromPgn(ONE.replace('Qh5', 'Nf3').replace('3. Qxe5#', '3. Nxe5'), 5)!.id).not.toBe(
      game.id,
    );
  });

  test('names that are not known are empty', () => {
    expect(storedFromPgn('[White "?"]\n\n1. e4 e5', 5)).toMatchObject({
      white: '',
      black: '',
      result: '*',
    });
  });

  test('null for what is no game', () => {
    expect(storedFromPgn('hello', 5)).toBeNull();
  });
});

const imported: ImportedGame = {
  id: 'lichess:abc',
  source: 'lichess',
  pgn: ONE,
  white: 'Anna',
  black: 'Boris',
  learner: 'b',
  result: '1-0',
  playedAt: 0,
  timeControl: null,
};

test('an imported game remembers which side the learner had', () => {
  const game = storedFromImport(imported, 7);
  expect(game).toMatchObject({ id: 'lichess:abc', source: 'lichess', createdAt: 7 });
  expect(learnerOf(game)).toBe('b');
  expect(sideOfReview(game)).toBe('b');
});

describe('the learner’s side of a saved game', () => {
  const game: StoredGame = {
    id: '1',
    pgn: ONE,
    white: 'You',
    black: 'Computer',
    result: '1-0',
    source: 'play',
    createdAt: 1,
  };
  test('comes from the play page, and is both when nobody said', () => {
    expect(learnerOf({ ...game, meta: { learner: 'white' } })).toBe('w');
    expect(learnerOf({ ...game, meta: { learner: 'black' } })).toBe('b');
    expect(learnerOf(game)).toBeNull();
    expect(sideOfReview(game)).toBe('both');
  });
  test('the choice made in the review wins', () => {
    expect(sideOfReview({ ...game, meta: { learner: 'white', reviewSide: 'both' } })).toBe('both');
    expect(sideOfReview({ ...game, meta: { learner: 'white', reviewSide: 'junk' } })).toBe('w');
  });
});

test('outcomeFor', () => {
  expect(outcomeFor('1-0', 'w')).toBe('won');
  expect(outcomeFor('1-0', 'b')).toBe('lost');
  expect(outcomeFor('0-1', 'b')).toBe('won');
  expect(outcomeFor('1/2-1/2', 'b')).toBe('draw');
  expect(outcomeFor('*', 'w')).toBe('unfinished');
});

test('moveCountOf counts the moves of both sides as one, without reading the game', () => {
  expect(moveCountOf('1. e4 e5 2. Nf3')).toBe(2);
  expect(moveCountOf(ONE)).toBe(3);
  expect(moveCountOf('e4 e5 Nf3 Nc6')).toBe(2);
  expect(moveCountOf('[White "Bc4 e4 e5"]\n\n*')).toBe(0);
  // Comments, side lines and marks are not moves of the game.
  expect(
    moveCountOf(
      '1. e4 {best is d4} e5 (1... c5 2. Nf3 (2. c3 d5) d6) 2. O-O-O $1 bxa8=Q+ ; Nf3 later\n3. Nbxd2!? *',
    ),
  ).toBe(3);
});

test('momentText gives the day and the time, and the year only when it is another one', () => {
  const now = new Date(2026, 11, 28);
  const words = (date: Date, lang: 'en' | 'ru') =>
    momentText(date, lang, now).replaceAll(/\s/g, ' ');
  expect(words(new Date(2026, 11, 27, 14, 5), 'en')).toBe('27 Dec, 14:05');
  expect(words(new Date(2026, 11, 27, 14, 5), 'ru')).toBe('27 дек., 14:05');
  expect(words(new Date(2025, 1, 3, 9, 30), 'en')).toBe('3 Feb 2025, 09:30');
});

test('dayOf writes a PGN date in the language of the page, as far as it is known', () => {
  expect(dayOf('2024.03.09', 'en')).toBe('9 Mar 2024');
  expect(dayOf('2024.03.09', 'ru')).toMatch(/^9 мар/);
  expect(dayOf('2024.??.??', 'en')).toBe('2024');
  expect(dayOf('????.??.??', 'en')).toBeNull();
  expect(dayOf('2024.13.45', 'en')).toBe('2024');
  expect(dayOf(undefined, 'en')).toBeNull();
});
