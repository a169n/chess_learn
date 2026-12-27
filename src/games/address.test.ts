// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { readAddress } from './address';

const UUID = '53740a7f-cbdd-11f0-936c-82a95d01000f';

describe('readAddress', () => {
  test('nothing', () => {
    expect(readAddress('  ', 'chesscom')).toEqual({ kind: 'empty' });
  });

  test.each(['erik', ' erik ', '@erik'])('a name belongs to the site of the field: %j', (text) => {
    expect(readAddress(text, 'chesscom')).toEqual({
      kind: 'player',
      site: 'chesscom',
      name: 'erik',
    });
    expect(readAddress(text, 'lichess')).toMatchObject({ site: 'lichess', name: 'erik' });
  });

  test.each([
    'https://www.chess.com/member/erik',
    'chess.com/member/erik',
    'http://chess.com/member/erik/',
    'https://www.chess.com/ru/member/erik?ref_id=5',
    'https://www.chess.com/members/view/erik',
    'https://www.chess.com/games/archive/erik?page=2',
    'https://www.chess.com/member/erik/games',
    'https://api.chess.com/pub/player/erik',
    'Follow me: https://www.chess.com/member/erik.',
  ])('a player on Chess.com: %s', (text) => {
    // The address says which site it is, whatever field it was put into.
    for (const site of ['chesscom', 'lichess'] as const) {
      expect(readAddress(text, site)).toEqual({ kind: 'player', site: 'chesscom', name: 'erik' });
    }
  });

  test.each([
    'https://lichess.org/@/erik',
    'lichess.org/@/erik/all',
    'https://lichess.org/@/erik?x=1',
  ])('a player on Lichess: %s', (text) => {
    expect(readAddress(text, 'chesscom')).toEqual({
      kind: 'player',
      site: 'lichess',
      name: 'erik',
    });
  });

  test.each([
    ['https://www.chess.com/game/live/187023056718', '187023056718'],
    ['https://www.chess.com/game/daily/1054412404?move=12', '1054412404'],
    ['https://www.chess.com/game/187023056718', '187023056718'],
    ['https://www.chess.com/analysis/game/live/187023056718?tab=review&move=3', '187023056718'],
    ['https://www.chess.com/analysis/game/live/187023056718/review', '187023056718'],
    ['https://www.chess.com/kk/game/live/187023056718#0', '187023056718'],
    ['https://www.chess.com/live/game/187023056718', '187023056718'],
    ['https://www.chess.com/daily/game/1054412404', '1054412404'],
    [`https://www.chess.com/game/live/${UUID.toUpperCase()}`, UUID],
    [
      'Check out this #chess game: Learner vs Player1 - https://www.chess.com/game/live/187023056718.',
      '187023056718',
    ],
    ['chess.com/game/live/187023056718', '187023056718'],
  ])('a game on Chess.com: %s', (text, id) => {
    expect(readAddress(text, 'chesscom')).toEqual({ kind: 'game', site: 'chesscom', id });
    expect(readAddress(text, 'lichess')).toEqual({ kind: 'game', site: 'chesscom', id });
  });

  test.each([
    ['https://lichess.org/lkJHPrYa', 'lkJHPrYa', undefined],
    ['https://lichess.org/lkJHPrYa/black', 'lkJHPrYa', 'b'],
    ['lichess.org/lkJHPrYa/white#12', 'lkJHPrYa', 'w'],
    ['https://lichess.org/lkJHPrYa1234', 'lkJHPrYa', undefined], // The address of a player.
    ['https://lichess.org/game/lkJHPrYa', 'lkJHPrYa', undefined],
    ['https://lichess.org/embed/game/lkJHPrYa?theme=blue', 'lkJHPrYa', undefined],
  ])('a game on Lichess: %s', (text, id, side) => {
    expect(readAddress(text, 'lichess')).toEqual({ kind: 'game', site: 'lichess', id, side });
  });

  test.each([
    'two words',
    'имя',
    'a/b',
    '../admin',
    'https://example.com/member/erik',
    'https://notchess.com/member/erik',
    'https://chess.com.example.org/member/erik',
    'https://www.chess.com/',
    'https://www.chess.com/home',
    'https://www.chess.com/game/computer/1234567',
    'https://lichess.org/training',
    'https://lichess.org/analysis',
    'https://lichess.org/study/lkJHPrYa',
    'https://lichess.org/tournament/lkJHPrYa',
  ])('what names neither a player nor a game: %s', (text) => {
    expect(readAddress(text, 'chesscom')).toEqual({ kind: 'unknown' });
  });
});
