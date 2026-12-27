import { describe, expect, test } from 'vitest';
import type { PieceSymbol } from '@/chess';
import type { WhyKind } from '@/content/openings/answers';
import { kazakhLetterProblem } from '../kazakhLetters';
import { openingWhy as en } from './en';
import { openingWhy as kk } from './kk';
import { openingWhy as ru } from './ru';

const kinds = Object.keys(en) as WhyKind[];
const PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];

/** Every sentence of a language, for every piece. */
const sentences = (texts: typeof en) =>
  kinds.flatMap((kind) =>
    PIECES.map((piece) => ({
      kind,
      text: texts[kind]({ piece, square: 'c4' }, { piece: 'n', square: 'e5' }),
    })),
  );

describe.each([
  ['en', en],
  ['ru', ru],
  ['kk', kk],
] as const)('%s', (lang, texts) => {
  test('every reason is a whole sentence that stands for moves only with {move} and {reply}', () => {
    for (const { kind, text } of sentences(texts)) {
      expect(text, kind).toMatch(/^[\p{Lu}{a-h]/u);
      expect(text, kind).toMatch(/[.]$/);
      expect(text, kind).not.toMatch(/undefined|\{(?!move\}|reply\})/);
      expect(text, kind).not.toMatch(/\d\s?%/);
      expect(text.length, kind).toBeLessThanOrEqual(170);
    }
  });

  test('no two reasons say the same', () => {
    const said = kinds.map((kind) =>
      texts[kind]({ piece: 'b', square: 'c4' }, { piece: 'n', square: 'e5' }),
    );
    expect(new Set(said).size).toBe(said.length);
  });

  test('its own letters', () => {
    if (lang === 'ru')
      for (const { text } of sentences(texts)) expect(text).not.toMatch(/[әғқңөұүһі]/);
    if (lang !== 'kk') return;
    for (const { kind, text } of sentences(texts)) {
      expect(kazakhLetterProblem(text.replace(/\{(move|reply)\}/g, '')), `${kind}: ${text}`).toBe(
        null,
      );
    }
  });
});

test('the king is named where a fork gives check', () => {
  const king = { piece: 'k' as const, square: 'e8' };
  const rook = { piece: 'r' as const, square: 'a8' };
  expect(en.fork(king, rook)).toContain('a check');
  expect(ru.fork(king, rook)).toContain('шах королю');
  expect(kk.fork(king, rook)).toContain('патшаға шах');
});
