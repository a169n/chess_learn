import { describe, expect, test } from 'vitest';
import { hashEpd, OpeningBook } from '@/chess';
import type { StoredGame } from '@/storage';
import { beginningOf, openingFens, openingsOf } from './fromGames';

const game = (moves: string, learner: 'white' | 'black' | null, result = '1-0'): StoredGame => ({
  id: moves,
  pgn: `[White "a"]\n[Black "b"]\n[Result "${result}"]\n\n${moves} ${result}`,
  white: 'a',
  black: 'b',
  result,
  source: 'chesscom',
  createdAt: 0,
  ...(learner && { meta: { learner } }),
});
const PIRC = '1. e4 {[%clk 0:09:58]} 1... d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7';
const ITALIAN = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5';
const BIRD = '1. f4 d5';
const AFTER_F4 = 'rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq -';
const book = new OpeningBook({
  names: { [AFTER_F4]: ['A02', 'Bird Opening: Some Line'] },
  book: [hashEpd(AFTER_F4)],
});
const all = () => true;

test('only the first moves of a game are read', () => {
  const long = `${ITALIAN} 4. c3 Nf6 5. d3 d6 6. O-O O-O 7. Re1 a6 8. Bb3 Ba7 9. h3 h6`;
  expect(beginningOf(game(long, null).pgn)).toMatch(/7\. Re1 a6 \*$/);
  expect(openingFens(game(long, null))).toHaveLength(14);
  expect(openingFens(game(PIRC, null))).toHaveLength(8);
});

test('a game from another position has no opening', () => {
  const other = { ...game(ITALIAN, 'white'), pgn: `[SetUp "1"]\n\n${ITALIAN} *` };
  expect(openingFens(other)).toEqual([]);
});

describe('what the learner plays often', () => {
  test('is counted for the side the learner had, with how it went', () => {
    const games = [
      game(PIRC, 'black', '0-1'),
      game(PIRC, 'black', '1-0'),
      game(PIRC, 'black', '1/2-1/2'),
      game(ITALIAN, 'white', '1-0'),
      game(ITALIAN, 'white', '1-0'),
      game(PIRC, 'white'),
      game(ITALIAN, null),
    ];
    expect(openingsOf(games, null, all)).toEqual([
      { side: 'b', games: 3, won: 1, lost: 1, id: 'pirc-defence', family: null },
      { side: 'w', games: 2, won: 2, lost: 0, id: 'italian-game', family: null },
    ]);
  });

  test('has the name of the book for what is not here', () => {
    const games = [game(BIRD, 'white'), game(BIRD, 'white')];
    expect(openingsOf(games, book, all)).toMatchObject([
      { id: null, family: 'Bird Opening', games: 2 },
    ]);
    expect(openingsOf(games, null, all)).toEqual([]);
  });

  test('one game is chance', () => {
    expect(openingsOf([game(ITALIAN, 'white')], book, all)).toEqual([]);
  });
});
