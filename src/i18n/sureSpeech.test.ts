// What Tai says around "Are you sure?": every sentence that the code can build, in each language.
import { describe, expect, test } from 'vitest';
import type { PieceSymbol } from '@/chess';
import { LOSSES } from '@/review/dangers';
import type { Lang } from './config';
import { LOCALES } from './config';
import { getDict } from './index';
import { kazakhLetterProblem, kazakhQuoteProblem } from './kazakhLetters';
import { getSureSpeech, type SureSpeech } from './sureSpeech';

const PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n'];

/** Every sentence: with each piece that takes, is taken or was taken before. */
function sentences(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(sentences) : [];
}
function reasons({ why }: SureSpeech): string[] {
  const lost = LOSSES.flatMap((loss) =>
    why.piece[loss].flatMap((say) =>
      PIECES.flatMap((piece) =>
        ([...PIECES, 'k', 'p'] as PieceSymbol[]).map((by) =>
          say({ by, piece, own: 'w', square: 'e5', took: 'p' }),
        ),
      ),
    ),
  );
  const forks = PIECES.flatMap((one) => [
    why.forkByCheck('b', one),
    ...PIECES.filter((other) => other !== one).map((other) => why.fork('b', one, other)),
  ]);
  return [...lost, ...forks];
}
const all = (lang: Lang) => {
  const speech = getSureSpeech(lang);
  return [...sentences(speech), ...reasons(speech)];
};

describe.each(LOCALES)('%s', (lang) => {
  const speech = getSureSpeech(lang);

  test('every sentence begins with a capital letter and ends as one', () => {
    for (const text of all(lang)) {
      // (One begins with the name of a square.)
      expect(text).toMatch(/^(\p{Lu}|e5 )/u);
      expect(text).toMatch(/[.?!]$/);
      expect(text).not.toMatch(/undefined|null|\d%| {2}/);
    }
  });

  test('says the commonest things in more than one way, and no two are alike', () => {
    for (const loss of LOSSES) {
      expect(speech.why.piece[loss].length).toBeGreaterThan(1);
      expect(speech.after.piece[loss].length).toBeGreaterThan(1);
      expect(new Set(speech.after.piece[loss]).size).toBe(speech.after.piece[loss].length);
      const loses = { by: 'p', piece: 'n', own: 'w', square: 'e5', took: 'p' } as const;
      const said = speech.why.piece[loss].map((say) => say(loses));
      expect(new Set(said).size).toBe(said.length);
    }
  });
});

test('Russian leaves no one-letter word alone at the end of a line', () => {
  const loose = all('ru').filter((text) => /(^|[\s«(])[вкоуиас] /i.test(text));
  expect(loose).toEqual([]);
});

test('Kazakh is typed with Kazakh letters', () => {
  for (const text of all('kk')) {
    expect(kazakhLetterProblem(text), text).toBeNull();
    expect(kazakhQuoteProblem(text), text).toBeNull();
  }
});

test('the numbers after a game are said in words that agree', () => {
  const [ru, kk, en] = (['ru', 'kk', 'en'] as const).map((lang) => getDict(lang).sure);
  expect(ru.result(4, 3)).toBe('Вопрос «Точно?» прозвучал 4 раза, 3 хода вы вернули.');
  expect(ru.result(1, 0)).toBe('Вопрос «Точно?» прозвучал 1 раз, ходов вы не возвращали.');
  expect(ru.review(5, 1)).toBe(
    'Вопрос «Точно?» прозвучал 5 раз. 1 ход вы вернули, в\u00A0разборе его нет.',
  );
  expect(kk.result(3, 2)).toBe('Тай «Сенімдісіз бе?» деп 3 рет сұрады, 2 жүрісті қайтардыңыз.');
  expect(en.result(1, 1)).toBe('Tai asked “Are you sure?” once, and you took back 1 move.');
  expect(en.review(3, 0)).toBe('Tai asked “Are you sure?” 3 times. You took back no move.');
});

test('the advice is not that a defender helps where it does not', () => {
  // Protected and still lost: whoever checks only for a defender keeps the mistake.
  const { ask, after } = getSureSpeech('en');
  expect(ask.defence.free).toMatch(/protected/);
  for (const text of [ask.defence.cheaper, ...after.piece.cheaper]) {
    expect(text).not.toMatch(/protected/);
  }
});
