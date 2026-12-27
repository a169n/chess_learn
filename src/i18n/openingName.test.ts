// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { openingName } from './openingName';
import type { OpeningsData } from '@/chess';

const data = JSON.parse(readFileSync('public/data/openings.json', 'utf8')) as OpeningsData;
const names = [...new Set(Object.values(data.names).map(([, name]) => name))];

describe('openingName in English', () => {
  test.each([
    ['Sicilian Defense: Najdorf Variation', 'Sicilian Defence: Najdorf Variation'],
    ['Center Game', 'Centre Game'],
    ['Ruy Lopez: Morphy Defense, Closed', 'Ruy Lopez: Morphy Defence, Closed'],
    ["King's Gambit", "King's Gambit"],
  ])('%s is written %s', (name, written) => {
    expect(openingName(name, 'en')).toBe(written);
  });
});

describe('openingName in Russian', () => {
  test.each([
    ['Sicilian Defense', 'Сицилианская защита'],
    ['Sicilian Defense: Najdorf Variation', 'Сицилианская защита, вариант Найдорфа'],
    ['Ruy Lopez: Morphy Defense, Closed', 'Испанская партия, защита Морфи, закрытый вариант'],
    ['Italian Game: Two Knights Defense', 'Итальянская партия, защита двух коней'],
    // A declined or accepted gambit is named after the gambit.
    ["Queen's Gambit Declined", 'Отказанный ферзевый гамбит'],
    ['Benko Gambit Accepted', 'Принятый волжский гамбит'],
    [
      "Queen's Gambit Declined: Tartakower Defense",
      'Отказанный ферзевый гамбит, защита Тартаковера',
    ],
    ["Barnes Opening: Fool's Mate", 'Дебют Барнса, дурацкий мат'],
    ["King's Pawn Game: Wayward Queen Attack", 'Дебют королевской пешки, ранний выход ферзя'],
    ['Scotch Game: Göring Gambit', 'Шотландская партия, гамбит Гёринга'],
    ["King's Indian Defense: Semi-Averbakh System", 'Староиндийская защита, система полу-Авербаха'],
    // The dash between two surnames does not begin a line.
    [
      'Caro-Kann Defense: Advance Variation',
      'Защита Каро\u00A0— Канн, вариант с\u00A0продвижением',
    ],
  ])('%s is %s', (name, written) => {
    expect(openingName(name, 'ru')).toBe(written);
  });

  test('ends before the first part that has no Russian name', () => {
    expect(openingName('Sicilian Defense: Najdorf Variation, Zagreb Variation', 'ru')).toBe(
      'Сицилианская защита, вариант Найдорфа',
    );
    expect(openingName('Sicilian Defense: Mongoose Variation, Main Line', 'ru')).toBe(
      'Сицилианская защита',
    );
    expect(openingName("King's Indian Attack, with Bf5", 'ru')).toBe('Староиндийское начало');
  });

  test('a name nobody has translated stays as it is', () => {
    expect(openingName('Some New Opening: Main Line', 'ru')).toBe('Some New Opening: Main Line');
  });

  test('every opening of the book has a Russian name', () => {
    expect(names.length).toBeGreaterThan(3000);
    expect(names.filter((name) => /[a-z]/i.test(openingName(name, 'ru')))).toEqual([]);
  });
});

test('in Kazakh a name is translated, or it stays as the book has it', () => {
  // Never half of each. (The names are the Russian ones until kk/openings.ts has its own.)
  const half = names.filter((name) => {
    const written = openingName(name, 'kk');
    return written !== name && /[a-z]/i.test(written);
  });
  expect(half).toEqual([]);
});
