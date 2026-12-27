import { expect, test } from 'vitest';
import { applyMove, START_FEN } from '@/chess';
import { getDict } from '@/i18n';
import { spokenMove } from './spokenMove';

const say = (lang: 'en' | 'ru', fen: string, san: string) =>
  spokenMove(applyMove(fen, san)!, getDict(lang)).replaceAll('\u00A0', ' ');

test('a move is said with its piece and its squares', () => {
  expect(say('en', START_FEN, 'Nf3')).toBe('White knight from g1 to f3.');
  expect(say('ru', START_FEN, 'Nf3')).toBe('Белый конь с g1 на f3.');
});

test('so are captures, checks, castling and promotions', () => {
  expect(say('en', '4k3/4p3/8/8/8/8/8/4RK2 w - - 0 1', 'Rxe7+')).toBe(
    'White rook from e1 takes on e7, check.',
  );
  expect(say('ru', 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'O-O-O')).toBe(
    'Чёрные: длинная рокировка.',
  );
  expect(say('en', '8/P7/8/8/8/8/8/k6K w - - 0 1', 'a8=Q+')).toBe(
    'White pawn from a7 to a8, becomes a queen, check.',
  );
  expect(say('ru', '3r2k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1', 'Rxd8#')).toBe(
    'Белая ладья с d1 берёт на d8, мат.',
  );
});
