import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { tieShortWords } from './typography';

const NBSP = '\u00A0';

describe('tieShortWords', () => {
  test('ties a one-letter word to the word after it and a dash to the word before it', () => {
    expect(tieShortWords('Ладья ходит в любую сторону и бьёт — так же.')).toBe(
      'Ладья ходит в\u00A0любую сторону и\u00A0бьёт\u00A0— так же.',
    );
  });

  test('knows the one-letter words in either case', () => {
    expect(tieShortWords('К королю. А ферзь?')).toBe('К\u00A0королю. А\u00A0ферзь?');
    for (const word of ['а', 'в', 'и', 'к', 'о', 'с', 'у', 'я']) {
      expect(tieShortWords(`ход ${word} ход`)).toBe(`ход ${word}${NBSP}ход`);
      const capital = word.toUpperCase();
      expect(tieShortWords(`${capital} ход`)).toBe(`${capital}${NBSP}ход`);
    }
  });

  test('leaves the last letter of a longer word alone', () => {
    expect(tieShortWords('тоска и скука')).toBe('тоска и\u00A0скука');
    expect(tieShortWords('окно в сад')).toBe('окно в\u00A0сад');
    expect(tieShortWords('вариант 1а ведёт к мату')).toBe('вариант 1а ведёт к\u00A0мату');
  });

  test('ties several one-letter words in a row', () => {
    expect(tieShortWords('и в доме')).toBe('и\u00A0в\u00A0доме');
    expect(tieShortWords('А у белых?')).toBe('А\u00A0у\u00A0белых?');
  });

  test('finds a one-letter word after punctuation, a bracket, a quotation mark or a number', () => {
    expect(tieShortWords('Шах, и король уходит')).toBe('Шах, и\u00A0король уходит');
    expect(tieShortWords('(в центре)')).toBe('(в\u00A0центре)');
    expect(tieShortWords('«а потом»')).toBe('«а\u00A0потом»');
    expect(tieShortWords('2 и 3')).toBe('2 и\u00A03');
  });

  test('ties the short dash as well as the long one, and never a hyphen', () => {
    expect(tieShortWords('ход – шах')).toBe('ход\u00A0– шах');
    expect(tieShortWords('А — это ладья')).toBe('А\u00A0— это ладья');
    expect(tieShortWords('из-за пешки, кто-то')).toBe('из-за пешки, кто-то');
    expect(tieShortWords('5 - 3')).toBe('5 - 3');
  });

  test('leaves alone a one-letter word with nothing after it', () => {
    expect(tieShortWords('ход и')).toBe('ход и');
    expect(tieShortWords('А?')).toBe('А?');
    expect(tieShortWords('ход в\nцентр')).toBe('ход в\nцентр');
  });

  test('does not take Latin letters for Russian words', () => {
    // The file names a to h are Latin letters, also where they look like Russian ones.
    expect(tieShortWords('пешка a или пешка c')).toBe('пешка a или пешка c');
    expect(tieShortWords('I see a rook')).toBe('I see a rook');
  });

  test('changes nothing in text that is tied already', () => {
    const tied = 'Ладья ходит в\u00A0любую сторону и\u00A0бьёт\u00A0— так же.';
    expect(tieShortWords(tied)).toBe(tied);
    expect(tieShortWords('и\u00A0в доме')).toBe('и\u00A0в\u00A0доме');
  });

  test('keeps the length of the text', () => {
    const text = 'А в углу — ладья, и у неё есть ход к центру.';
    expect(tieShortWords(text)).toHaveLength(text.length);
    expect(tieShortWords('')).toBe('');
  });

  test('is written without a lookbehind, which Safari before 16.4 cannot read', () => {
    // The site ships this file with every page that shows Russian text. A browser that
    // does not know `(?<!…)` and `(?<=…)` refuses the whole script that holds one, and the
    // part of the page that script draws stays empty. No test in Node can show that, so
    // this one reads the file.
    const file = join(dirname(fileURLToPath(import.meta.url)), 'typography.ts');
    expect(readFileSync(file, 'utf8')).not.toMatch(/\(\?<[=!]/);
  });
});
