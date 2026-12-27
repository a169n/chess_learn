import { describe, expect, test } from 'vitest';
import { LOCALES } from './config';
import { getDict, langStaticPaths, plural } from './index';

describe('plural', () => {
  const moves = { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' };

  test.each([
    [0, 'ходов'],
    [1, 'ход'],
    [2, 'хода'],
    [3, 'хода'],
    [4, 'хода'],
    [5, 'ходов'],
    [11, 'ходов'],
    [12, 'ходов'],
    [14, 'ходов'],
    [20, 'ходов'],
    [21, 'ход'],
    [22, 'хода'],
    [25, 'ходов'],
    [100, 'ходов'],
    [101, 'ход'],
    [111, 'ходов'],
    [112, 'ходов'],
    [122, 'хода'],
    [1001, 'ход'],
  ] as const)('Russian: %i takes the form "%s"', (n, word) => {
    expect(plural('ru', n, moves)).toBe(word);
  });

  test('Russian: a fraction takes the "other" form', () => {
    expect(plural('ru', 1.5, moves)).toBe('хода');
  });

  test('English has one form for 1 and another for everything else', () => {
    const forms = { one: 'move', other: 'moves' };
    expect(plural('en', 1, forms)).toBe('move');
    expect(plural('en', 2, forms)).toBe('moves');
    expect(plural('en', 0, forms)).toBe('moves');
    expect(plural('en', 21, forms)).toBe('moves');
  });

  test('falls back to "other" when the form for that number is not given', () => {
    expect(plural('ru', 2, { one: 'ход', other: 'ходов' })).toBe('ходов');
    expect(plural('ru', 5, { one: 'ход', few: 'хода', other: 'нет формы' })).toBe('нет формы');
  });

  test('English ignores forms that English does not have', () => {
    expect(plural('en', 2, { one: 'move', few: 'wrong', many: 'wrong', other: 'moves' })).toBe(
      'moves',
    );
  });
});

/** Every leaf of a dictionary as "path.to.key: kind", where kind is "string" or "function". */
function leaves(value: unknown, path = ''): string[] {
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) =>
      leaves(child, path ? `${path}.${key}` : key),
    );
  }
  return [`${path}: ${typeof value}`];
}

/** Every string in a dictionary, with its path. Functions are left out. */
function strings(value: unknown, path = ''): [path: string, text: string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) =>
      strings(child, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

describe('dictionaries', () => {
  test('no text has a letter for which one more font file would be loaded', () => {
    // The non-breaking hyphen is in none of the files that every page loads: 104 kB for a dash.
    for (const lang of LOCALES) {
      const found = strings(getDict(lang)).filter(([, text]) => text.includes('\u2011'));
      expect(found).toEqual([]);
    }
  });

  test('each language has its own navigation labels', () => {
    expect(getDict('ru').common.nav.learn).not.toBe(getDict('en').common.nav.learn);
  });

  test('the same language always gives the same object', () => {
    expect(getDict('ru')).toBe(getDict('ru'));
    expect(getDict('en')).not.toBe(getDict('ru'));
  });

  test.each(LOCALES)('every namespace is there (%s)', (lang) => {
    expect(Object.keys(getDict(lang))).toEqual(
      expect.arrayContaining([
        'common',
        'home',
        'board',
        'settings',
        'play',
        'analysis',
        'review',
        'puzzles',
        'learn',
        'about',
        'explain',
      ]),
    );
  });

  test('Russian has exactly the keys of English, each of the same kind', () => {
    expect(leaves(getDict('ru')).sort()).toEqual(leaves(getDict('en')).sort());
  });

  test('the common namespace has the navigation labels and the generic buttons', () => {
    const paths = leaves(getDict('en').common);
    expect(paths).toEqual(
      expect.arrayContaining([
        'siteName: string',
        'nav.learn: string',
        'nav.puzzles: string',
        'nav.play: string',
        'nav.review: string',
        'nav.analysis: string',
        'nav.settings: string',
        'nav.about: string',
        'actions.next: string',
        'actions.back: string',
        'actions.close: string',
        'actions.cancel: string',
        'actions.retry: string',
        'actions.hint: string',
        'actions.solution: string',
        'actions.continue: string',
        'loading: string',
        'error: string',
      ]),
    );
  });

  test.each(LOCALES)('no string is blank (%s)', (lang) => {
    for (const [path, text] of strings(getDict(lang))) {
      expect(text.trim(), path).not.toBe('');
    }
  });

  test('Russian ties a one-letter preposition or conjunction to the word after it', () => {
    // After an ordinary space the line can break, and «в», «и» or «с» is left alone at the
    // end of a line. A no-break space keeps it with its word: 'играть в\u00A0шахматы'.
    const loose = strings(getDict('ru'))
      .filter(([, text]) => /(?<![а-яё])[вксоуиа] /i.test(text))
      .map(([path]) => path);

    expect(loose, 'write \\u00A0 instead of the space after в, к, с, о, у, и, а').toEqual([]);
  });

  test('the common strings are Russian in Russian and English in English', () => {
    // The site name is the same in both languages.
    const siteName = getDict('en').common.siteName;

    for (const [path, text] of strings(getDict('ru').common)) {
      if (text !== siteName) expect(text, path).toMatch(/[а-яё]/i);
    }
    for (const [path, text] of strings(getDict('en').common)) {
      expect(text, path).not.toMatch(/[а-яё]/i);
    }
  });
});

describe('langStaticPaths', () => {
  test('gives one page per language, with the language as route parameter and as prop', () => {
    expect(langStaticPaths()).toEqual([
      { params: { lang: 'en' }, props: { lang: 'en' } },
      { params: { lang: 'ru' }, props: { lang: 'ru' } },
    ]);
  });
});
