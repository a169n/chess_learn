import { describe, expect, test } from 'vitest';
import { formatSan, moveNumberLabel, sanPiece } from './notation';

describe('formatSan', () => {
  test('latin leaves the move as chess.js writes it', () => {
    for (const san of ['Nf3', 'Kxe2', 'Qxe5+', 'O-O-O', 'e8=Q#', 'exd5', 'e4']) {
      expect(formatSan(san, 'latin')).toBe(san);
    }
  });

  test.each([
    ['Nf3', '♘f3'],
    ['Kxe2', '♔xe2'],
    ['Qxe5+', '♕xe5+'],
    ['Rad1', '♖ad1'],
    ['Bb5', '♗b5'],
    ['R1a3', '♖1a3'],
    ['Qh4xe1#', '♕h4xe1#'],
    ['e4', 'e4'],
    ['exd5', 'exd5'],
    ['bxc3', 'bxc3'],
    ['e8=Q#', 'e8=♕#'],
    ['dxe8=N+', 'dxe8=♘+'],
    ['O-O', 'O-O'],
    ['O-O-O+', 'O-O-O+'],
  ])('figurine writes %s as %s', (san, expected) => {
    expect(formatSan(san, 'figurine')).toBe(expected);
  });

  test.each([
    ['Nf3', 'Кf3'],
    ['Kxe2', 'Кр:e2'],
    ['Qxe5+', 'Ф:e5+'],
    ['O-O-O', '0-0-0'],
    ['e8=Q#', 'e8=Ф#'],
    ['exd5', 'e:d5'],
    ['Ke2', 'Крe2'],
    ['Qh4#', 'Фh4#'],
    ['Rad1', 'Лad1'],
    ['Bb5+', 'Сb5+'],
    ['Nbxd2', 'Кb:d2'],
    ['R1xa3', 'Л1:a3'],
    ['Qh4xe1', 'Фh4:e1'],
    ['dxe8=N+', 'd:e8=К+'],
    ['a1=R', 'a1=Л'],
    ['h8=B', 'h8=С'],
    ['e4', 'e4'],
    ['O-O', '0-0'],
    ['O-O+', '0-0+'],
    ['O-O-O#', '0-0-0#'],
  ])('russian writes %s as %s', (san, expected) => {
    expect(formatSan(san, 'russian')).toBe(expected);
  });

  test('russian piece letters are Cyrillic, not the Latin letters that look the same', () => {
    const codes = (text: string) => [...text].map((char) => char.codePointAt(0));
    expect(codes(formatSan('Ke2', 'russian')).slice(0, 2)).toEqual([0x41a, 0x440]); // Кр
    expect(codes(formatSan('Qd1', 'russian'))[0]).toBe(0x424); // Ф
    expect(codes(formatSan('Ra1', 'russian'))[0]).toBe(0x41b); // Л
    expect(codes(formatSan('Bc1', 'russian'))[0]).toBe(0x421); // С
    expect(codes(formatSan('Nb1', 'russian'))[0]).toBe(0x41a); // К
  });

  test('figurines are the white chess symbols', () => {
    const code = (san: string) => formatSan(san, 'figurine').codePointAt(0);
    expect(code('Ke2')).toBe(0x2654);
    expect(code('Qd1')).toBe(0x2655);
    expect(code('Ra1')).toBe(0x2656);
    expect(code('Bc1')).toBe(0x2657);
    expect(code('Nb1')).toBe(0x2658);
  });

  test('keeps annotation marks after the move', () => {
    expect(formatSan('Nf3!', 'figurine')).toBe('♘f3!');
    expect(formatSan('Qxf7#!!', 'russian')).toBe('Ф:f7#!!');
    expect(formatSan('exd5?!', 'russian')).toBe('e:d5?!');
    expect(formatSan('O-O?', 'russian')).toBe('0-0?');
  });

  test('translates a promotion written without the equals sign', () => {
    expect(formatSan('e8Q', 'russian')).toBe('e8Ф');
    expect(formatSan('e8Q+', 'figurine')).toBe('e8♕+');
  });

  test('returns text that is not a move unchanged', () => {
    for (const text of ['', 'hello', '--', '1-0', 'Kaboom', 'Nf9', 'x', '0-0']) {
      expect(formatSan(text, 'figurine')).toBe(text);
      expect(formatSan(text, 'russian')).toBe(text);
    }
  });
});

describe('sanPiece', () => {
  test('names the piece that moves', () => {
    expect(sanPiece('Nf3')).toBe('n');
    expect(sanPiece('Kxe2')).toBe('k');
    expect(sanPiece('Qh4#')).toBe('q');
    expect(sanPiece('Rad1')).toBe('r');
    expect(sanPiece('Bb5+')).toBe('b');
    expect(sanPiece('N1d2')).toBe('n');
  });

  test('is null for pawn moves, also from the b-file and when promoting', () => {
    expect(sanPiece('e4')).toBeNull();
    expect(sanPiece('exd5')).toBeNull();
    expect(sanPiece('bxc3')).toBeNull();
    expect(sanPiece('b4')).toBeNull();
    expect(sanPiece('e8=Q')).toBeNull();
  });

  test('is null for castling', () => {
    expect(sanPiece('O-O')).toBeNull();
    expect(sanPiece('O-O-O+')).toBeNull();
  });

  test('is null for text that is not a move', () => {
    expect(sanPiece('')).toBeNull();
    expect(sanPiece('hello')).toBeNull();
    expect(sanPiece('Kaboom')).toBeNull();
  });
});

describe('moveNumberLabel', () => {
  test("numbers White's moves with a dot and Black's with an ellipsis", () => {
    expect(moveNumberLabel(1)).toBe('1.');
    expect(moveNumberLabel(2)).toBe('1…');
    expect(moveNumberLabel(3)).toBe('2.');
    expect(moveNumberLabel(4)).toBe('2…');
    expect(moveNumberLabel(23)).toBe('12.');
    expect(moveNumberLabel(24)).toBe('12…');
  });

  test('is empty for the position before any move', () => {
    expect(moveNumberLabel(0)).toBe('');
    expect(moveNumberLabel(-1)).toBe('');
    expect(moveNumberLabel(Number.NaN)).toBe('');
  });
});
