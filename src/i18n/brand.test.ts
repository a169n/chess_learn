// @vitest-environment node
// The words of the brand, and that the old name of the site is gone from what a visitor reads.
import { describe, expect, test } from 'vitest';
import { RANKS } from '@/lib/ranks';
import { LOCALES } from './config';
import { getDict } from './index';

/** Every string of a dictionary, and what its functions write when they are given words. */
function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return [String(value)];
  if (typeof value !== 'object' || value === null) return [];
  return Object.values(value).flatMap(texts);
}

describe.each(LOCALES)('the brand (%s)', (lang) => {
  const { brand, common } = getDict(lang);

  test('the coloured part of the slogan stands in the slogan', () => {
    expect(brand.line).toContain(brand.accent);
  });

  test('the full name begins with the short one, and is the name of the site', () => {
    expect(brand.fullName.startsWith(`${brand.name} `)).toBe(true);
    expect(common.siteName).toBe(brand.fullName);
  });

  test('no text has the old name of the site', () => {
    expect(texts(getDict(lang)).filter((text) => /chess learn/i.test(text))).toEqual([]);
  });

  test('the site is called by its full name wherever a text names it', () => {
    // «Тай» сайты, the Tai site: the short name alone can be taken for a Thai.
    expect(
      texts(getDict(lang)).filter((text) => /«тай»|["“]tai["”]|\btai (?:web)?site/i.test(text)),
    ).toEqual([]);
    const { about, home, settings } = getDict(lang);
    for (const text of [home.metaTitle, about.description, about.lead, settings.description]) {
      expect(text).toContain(brand.fullName);
    }
  });

  test('where a stranger meets the name first, a word says that Tai is a horse', () => {
    const horse = /horse|жереб[её]н|жылқы/i;
    for (const text of [getDict(lang).home.description, brand.share.intro, brand.share.picture]) {
      expect(text).toMatch(horse);
    }
  });

  test('every rank has a name of its own', () => {
    const names = RANKS.map((rank) => brand.ranks[rank].name);
    expect(new Set(names).size).toBe(RANKS.length);
  });

  test('the bubble that tells of a new rank keeps to two lines', () => {
    for (const rank of RANKS) {
      const { name, years } = brand.ranks[rank];
      expect(brand.rank.reached(name, years).length).toBeLessThanOrEqual(48);
    }
  });
});

test('the proverb and the definition are the same, in Kazakh, in every language', () => {
  for (const key of ['proverb', 'definition'] as const) {
    expect(new Set(LOCALES.map((lang) => getDict(lang).brand.about[key])).size).toBe(1);
  }
});
