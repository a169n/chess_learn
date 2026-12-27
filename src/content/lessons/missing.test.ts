import { describe, expect, test } from 'vitest';
import { formatMissing, missingTexts } from './missing';
import type { Lesson } from './schema';

const text = (kk?: string) => ({ en: 'One', ru: 'Один', ...(kk !== undefined && { kk }) });
const lesson = {
  id: 'the-rook',
  title: text('Тура'),
  summary: text(),
  steps: [
    { type: 'explain', text: text('Бір') },
    { type: 'move', prompt: text(), wrong: [{ move: 'Re4', text: text() }], success: text(' ') },
    { type: 'choice', prompt: text('Бір'), options: [text('Бір'), text()], explain: text('Бір') },
  ],
} as unknown as Lesson;

describe('missingTexts', () => {
  test('counts every text of a lesson and names those without Kazakh', () => {
    expect(missingTexts(lesson)).toEqual({
      total: 10,
      places: [
        'summary',
        'step 2: prompt',
        'step 2: wrong 1 text',
        'step 2: success',
        'step 3: options 2',
      ],
    });
  });

  test('no text is without Russian', () => {
    expect(missingTexts(lesson, 'ru').places).toEqual([]);
  });
});

test('formatMissing says where a translation has gaps', () => {
  expect(formatMissing([lesson])).toContain(
    '  the-rook: 5 of 10 texts (summary; step 2: prompt; step 2: wrong 1 text;',
  );
});
