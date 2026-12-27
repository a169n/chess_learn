import { expect, test } from 'vitest';
import { applyMove, legalDests, parseGame, validateFen } from '@/chess';
import { HERO_ANSWER, HERO_FEN, HERO_LAST_MOVE, piecesOf } from './heroPosition';

// Morphy against the Duke of Brunswick and Count Isouard, Paris 1858, up to the position
// that the home page shows: https://en.wikipedia.org/wiki/Opera_Game
const GAME =
  '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 ' +
  '9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7';

test('the position on the home page is the one of the game', () => {
  const last = parseGame(GAME)!.moves.at(-1)!;
  expect(HERO_FEN).toBe(last.fen);
  expect(HERO_LAST_MOVE).toEqual({ from: last.from, to: last.to });
  expect(validateFen(HERO_FEN).ok).toBe(true);
});

test('the answer is mate in two, and Black has no other reply', () => {
  const [queen, knight, rook] = HERO_ANSWER;
  const check = applyMove(HERO_FEN, queen)!;
  expect(check.san).toBe('Qb8+');
  expect([...legalDests(check.fen)]).toEqual([[knight.from, [knight.to]]]);
  const taken = applyMove(check.fen, knight)!;
  expect(taken.san).toBe('Nxb8');
  const mate = applyMove(taken.fen, rook)!;
  expect(mate.san).toBe('Rd8#');
  expect(mate.isCheckmate).toBe(true);
});

test('piecesOf places every piece by column and row from the top left', () => {
  expect(piecesOf('8/1k6/8/8/8/8/8/6RK w - - 0 1')).toEqual([
    { piece: 'bK', square: 'b7', column: 1, row: 1 },
    { piece: 'wR', square: 'g1', column: 6, row: 7 },
    { piece: 'wK', square: 'h1', column: 7, row: 7 },
  ]);
  expect(piecesOf(HERO_FEN)).toHaveLength(21);
});
