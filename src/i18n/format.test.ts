import { describe, expect, test } from 'vitest';
import { dateText, dayText, monthText, numberText, weekdayText } from './format';

const moment = new Date(2024, 2, 9, 4, 5);

describe('dateText', () => {
  test.each([
    ['en', '9 Mar 2024', '9 Mar, 04:05'],
    ['kk', '2024 ж. 9 нау.', '9 нау., 04:05'],
  ] as const)('writes a day and a moment (%s)', (lang, day, time) => {
    expect(dateText(moment, lang, { year: true })).toBe(day);
    expect(dateText(moment, lang, { time: true })).toBe(time);
  });

  test('Russian has its own order', () => {
    expect(dateText(moment, 'ru', { year: true })).toMatch(/^9 мар\. 2024/);
  });

  test('Kazakh dates are the ones of the Unicode locale data, in every month', () => {
    for (let month = 0; month < 12; month += 1) {
      const date = new Date(2026, month, 1, 14, 30);
      const plain = (text: string) => text.replaceAll(/[\u00A0\u202F]/g, ' ');
      const options = { day: 'numeric', month: 'short' } as const;
      expect(dateText(date, 'kk')).toBe(plain(date.toLocaleDateString('kk', options)));
      expect(dateText(date, 'kk', { year: true })).toBe(
        plain(date.toLocaleDateString('kk', { ...options, year: 'numeric' })),
      );
    }
  });
});

test('numberText writes a fraction as the language does', () => {
  expect(numberText(98.6, 'en')).toBe('98.6');
  expect(numberText(98.6, 'ru')).toBe('98,6');
  expect(numberText(98.6, 'kk')).toBe('98,6');
});

test('monthText writes a whole month with its year', () => {
  expect(monthText(moment, 'en')).toBe('March 2024');
  expect(monthText(moment, 'ru')).toBe('март 2024');
  expect(monthText(moment, 'kk')).toBe('2024 ж. наурыз');
});

test('a day with its whole month, and the days of the week', () => {
  const day = new Date(2026, 11, 28, 12);
  expect(['en', 'ru', 'kk'].map((lang) => dayText(day, lang as 'en'))).toEqual([
    '28\u00A0December',
    '28\u00A0декабря',
    '28\u00A0желтоқсан',
  ]);
  const week = (lang: 'en' | 'ru' | 'kk') =>
    Array.from({ length: 7 }, (_, i) => weekdayText(new Date(2026, 11, 28 + i, 12), lang)).join(
      ' ',
    );
  expect(week('en')).toBe('Mon Tue Wed Thu Fri Sat Sun');
  expect(week('ru')).toBe('пн вт ср чт пт сб вс');
  expect(week('kk')).toBe('дс сс ср бс жм сб жс');
});
