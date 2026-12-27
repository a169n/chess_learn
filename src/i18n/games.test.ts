import { describe, expect, test } from 'vitest';
import { tieShortWords } from '@/lib/typography';
import { getDict } from './index';
import { kazakhLetterProblem, kazakhQuoteProblem } from './kazakhLetters';

/** Every text of the namespace, those a function builds included. */
function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') {
    return [(value as (...values: unknown[]) => string)('Chess.com', 3)];
  }
  return Object.values(value as object).flatMap(texts);
}

describe('the texts about games from elsewhere', () => {
  test('Russian: short words are tied, also in text that is built', () => {
    for (const text of texts(getDict('ru').games)) expect(text).toBe(tieShortWords(text));
  });

  test('Kazakh: the letters and the quotation marks are Kazakh ones', () => {
    for (const text of texts(getDict('kk').games)) {
      expect(kazakhLetterProblem(text), text).toBeNull();
      expect(kazakhQuoteProblem(text), text).toBeNull();
    }
  });
});
