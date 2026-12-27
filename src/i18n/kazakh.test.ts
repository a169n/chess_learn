// @vitest-environment node
// How far the Kazakh dictionary is translated, and whether what is translated is typed with
// Kazakh letters. (Run in Node: the files are read from disk.)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { LOCALES } from './config';
import { getDict, type Dict } from './index';
import { kazakhLetterProblem, kazakhQuoteProblem } from './kazakhLetters';

/**
 * The files of src/i18n/kk/ that still show the Russian words. Whoever translates one takes
 * its name off this list. When the list is empty, Kazakh is done.
 */
const NOT_TRANSLATED = ['analysis', 'review', 'puzzles', 'explain', 'openings'];

const MARK = '// kk: not translated yet';
const namespaces = Object.keys(getDict('kk')) as (keyof Dict)[];

/** The letter of a piece in front of a square: «Кf3» is no slip of the keyboard. */
const PIECE_LETTER = /(?<!\p{L})(?:Кр|[ФЛСК])(?=:?[a-h][1-8])/gu;

/** Every string in a dictionary, with its path. Functions are left out. */
function strings(value: unknown, path: string): [path: string, text: string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

describe('the Kazakh dictionary', () => {
  test('the namespaces that are not translated are the ones on the list', () => {
    const marked = [...namespaces, 'openings'].filter((name) =>
      readFileSync(fileURLToPath(new URL(`./kk/${name}.ts`, import.meta.url)), 'utf8').includes(
        MARK,
      ),
    );
    expect(marked).toEqual(NOT_TRANSLATED);
  });

  test('a namespace that is translated is not the Russian one', () => {
    for (const name of namespaces) {
      const isRussian = getDict('kk')[name] === getDict('ru')[name];
      expect(isRussian, name).toBe(NOT_TRANSLATED.includes(name));
    }
  });

  const translated = namespaces.filter((name) => !NOT_TRANSLATED.includes(name));
  const texts = translated.flatMap((name) => strings(getDict('kk')[name], name));

  test('what is translated is typed with Kazakh letters and quoted with «…»', () => {
    for (const [path, text] of texts) {
      expect(kazakhLetterProblem(text.replace(PIECE_LETTER, '')), path).toBeNull();
      expect(kazakhQuoteProblem(text), path).toBeNull();
    }
  });

  test('has the same navigation in no two languages', () => {
    const learn = LOCALES.filter((lang) => lang !== 'kk' || translated.includes('common')).map(
      (lang) => getDict(lang).common.nav.learn,
    );
    expect(new Set(learn).size).toBe(learn.length);
  });
});

describe('kazakhLetterProblem', () => {
  test.each([
    'Уәзір кез келген бағытта жүреді.',
    'Қазақша',
    'Піл',
    'Пилот картаға қарады, категория',
    'Мат',
    'Шах және мат: d8 шаршысына барыңыз!',
    'Цирк, щётка, объект, эндшпиль, ферзь', // Loan words keep their letters.
    'FEN немесе PGN-ді қойыңыз.',
    'Тыңдаушы 5 жүріс жасады',
  ])('finds nothing wrong with «%s»', (text) => {
    expect(kazakhLetterProblem(text)).toBeNull();
  });

  test.each([
    ['a Latin i', 'бi\u0440 жүріс', /two alphabets in «бi/],
    ['a Latin schwa', 'у\u0259зір', /two alphabets/],
    ['a Latin h', 'ай\u0068ан', /two alphabets/],
    ['a letter of another Cyrillic alphabet', 'ж\u04EFріс', /«\u04EF», which is not a Kazakh one/],
    ['a word typed on a Russian keyboard', 'Уазирди алыңыз', /«Уазирди» .* «уәзірди»/],
    ['a word with one of its letters missing', 'казақ шахматы', /«казақ» .* «қазақ»/],
    ['a Russian text', 'Слон ходит по диагонали и бьёт фигуру', /looks like Russian/],
  ])('finds %s', (_what, text, problem) => {
    expect(kazakhLetterProblem(text)).toMatch(problem);
  });
});
