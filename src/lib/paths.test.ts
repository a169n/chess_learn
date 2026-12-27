import { afterEach, describe, expect, test, vi } from 'vitest';
import { isLang, LOCALES } from '@/i18n/config';
import { BASE, joinBase, localePath, switchLang, withBase } from './paths';

describe('joinBase', () => {
  test('puts exactly one slash between the base and the path', () => {
    expect(joinBase('/', 'engine/x.wasm')).toBe('/engine/x.wasm');
    expect(joinBase('/chess_learn/', '/engine/x.wasm')).toBe('/chess_learn/engine/x.wasm');
    expect(joinBase('/chess_learn', 'ru/learn/')).toBe('/chess_learn/ru/learn/');
  });

  test('collapses doubled slashes where the two parts meet', () => {
    expect(joinBase('/chess_learn//', '//engine/x.wasm')).toBe('/chess_learn/engine/x.wasm');
  });

  test('returns the base itself, ending in a slash, for an empty path', () => {
    expect(joinBase('/chess_learn', '')).toBe('/chess_learn/');
    expect(joinBase('/', '')).toBe('/');
  });

  test('starts from the site root when the base has no leading slash', () => {
    expect(joinBase('chess_learn', 'x.svg')).toBe('/chess_learn/x.svg');
    expect(joinBase('', 'x.svg')).toBe('/x.svg');
  });

  test('keeps a base made of several segments', () => {
    expect(joinBase('/a/b/', 'c.json')).toBe('/a/b/c.json');
  });
});

describe('at the site root (the base under Vitest is "/")', () => {
  test('BASE is the root', () => {
    expect(BASE).toBe('/');
  });

  test('withBase gives an asset URL from the root', () => {
    expect(withBase('engine/x.wasm')).toBe('/engine/x.wasm');
    expect(withBase('/engine/x.wasm')).toBe('/engine/x.wasm');
  });

  test('localePath gives a page URL that starts with the language and ends in a slash', () => {
    expect(localePath('ru', 'learn')).toBe('/ru/learn/');
    expect(localePath('en', '/learn/the-rook/')).toBe('/en/learn/the-rook/');
  });

  test('localePath without a path is the home page of that language', () => {
    expect(localePath('en')).toBe('/en/');
    expect(localePath('ru', '')).toBe('/ru/');
    expect(localePath('ru', '/')).toBe('/ru/');
  });

  test('switchLang keeps the page and changes the language', () => {
    expect(switchLang('/en/learn/the-rook/', 'ru')).toBe('/ru/learn/the-rook/');
    expect(switchLang('/ru/', 'en')).toBe('/en/');
  });

  test('switchLang changes only the language segment', () => {
    expect(switchLang('/en/learn/en/', 'ru')).toBe('/ru/learn/en/');
  });

  test('switchLang to the current language returns the same page', () => {
    expect(switchLang('/en/learn/', 'en')).toBe('/en/learn/');
  });

  test('switchLang adds the trailing slash when the pathname lacks it', () => {
    expect(switchLang('/en/learn', 'ru')).toBe('/ru/learn/');
    expect(switchLang('/en', 'ru')).toBe('/ru/');
  });

  test('switchLang goes to the home page from a page outside any language', () => {
    expect(switchLang('/', 'ru')).toBe('/ru/');
    expect(switchLang('/404/', 'ru')).toBe('/ru/');
    expect(switchLang('/english/learn/', 'ru')).toBe('/ru/');
  });
});

describe('under a non-root base path', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  // BASE is read once, when the module loads, so load a fresh copy for each base.
  async function loadPaths(baseUrl: string) {
    vi.stubEnv('BASE_URL', baseUrl);
    vi.resetModules();
    return import('./paths');
  }

  test('BASE ends in a slash even when BASE_URL does not', async () => {
    const paths = await loadPaths('/chess_learn');
    expect(paths.BASE).toBe('/chess_learn/');
  });

  test('withBase puts assets under the base', async () => {
    const paths = await loadPaths('/chess_learn/');
    expect(paths.withBase('engine/x.wasm')).toBe('/chess_learn/engine/x.wasm');
  });

  test('localePath puts pages under the base', async () => {
    const paths = await loadPaths('/chess_learn/');
    expect(paths.localePath('ru', 'learn')).toBe('/chess_learn/ru/learn/');
    expect(paths.localePath('en')).toBe('/chess_learn/en/');
  });

  test('switchLang keeps the base and the page', async () => {
    const paths = await loadPaths('/chess_learn/');
    expect(paths.switchLang('/chess_learn/en/learn/the-rook/', 'ru')).toBe(
      '/chess_learn/ru/learn/the-rook/',
    );
  });

  test('switchLang goes to the home page from the site root', async () => {
    const paths = await loadPaths('/chess_learn/');
    expect(paths.switchLang('/chess_learn/', 'ru')).toBe('/chess_learn/ru/');
    expect(paths.switchLang('/chess_learn', 'en')).toBe('/chess_learn/en/');
  });
});

describe('isLang', () => {
  test('accepts the site languages', () => {
    for (const lang of LOCALES) expect(isLang(lang)).toBe(true);
    expect(isLang('kk')).toBe(true);
  });

  test('rejects other strings', () => {
    expect(isLang('de')).toBe(false);
    expect(isLang('EN')).toBe(false);
    expect(isLang('')).toBe(false);
    expect(isLang('constructor')).toBe(false);
  });

  test('rejects values that are not strings', () => {
    expect(isLang(undefined)).toBe(false);
    expect(isLang(null)).toBe(false);
    expect(isLang(0)).toBe(false);
    expect(isLang(['en'])).toBe(false);
  });
});
