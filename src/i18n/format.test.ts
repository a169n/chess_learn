import { describe, expect, test } from 'vitest';
import { dateText, monthText, numberText } from './format';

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
