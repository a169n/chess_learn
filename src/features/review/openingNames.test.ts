// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { OpeningsData } from '@/chess';
import { getDict } from '@/i18n';

test('every opening of the data file has a Russian name', () => {
  const data = JSON.parse(readFileSync('public/data/openings.json', 'utf8')) as OpeningsData;
  const { openingName } = getDict('ru').review.report;
  const names = [...new Set(Object.values(data.names).map(([, name]) => name))];
  expect(names.length).toBeGreaterThan(1000);
  // A name that has no translation is given as it is, in Latin letters.
  expect(names.filter((name) => /[a-z]/i.test(openingName(name)))).toEqual([]);
  expect(openingName('Old Indian Defense: Ukrainian Variation')).toBe('Древнеиндийская защита');
});
