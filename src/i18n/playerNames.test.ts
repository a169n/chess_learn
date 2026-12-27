import { describe, expect, test } from 'vitest';
import { getDict } from './index';
import { playerNames, siteName } from './playerNames';

const en = getDict('en');
const ru = getDict('ru');

describe('a game played here', () => {
  const game = {
    white: 'You',
    black: 'Computer (level 3)',
    source: 'play' as const,
    meta: { level: 3, learner: 'white' },
  };

  test('is named in the language of the page, whichever it was played in', () => {
    expect(playerNames(game, en)).toEqual({
      white: 'You',
      black: 'Computer (level 3)',
      players: 'You against the computer (level 3)',
    });
    const russian = {
      white: 'Вы',
      black: 'Компьютер (уровень 3)',
      players: 'Вы против компьютера (уровень 3)',
    };
    expect(playerNames(game, ru)).toEqual(russian);
    expect(playerNames({ ...game, white: 'Вы', black: 'Компьютер (уровень 3)' }, ru)).toEqual(
      russian,
    );
    expect(siteName('Компьютер (уровень 8)', en)).toBe('Computer (level 8)');
  });
});

test('other names stay as they are', () => {
  const game = { white: 'Иванов', black: 'Petrov', source: 'pgn' as const };
  expect(playerNames(game, en).players).toBe('Иванов – Petrov');
  expect(playerNames(game, ru)).toMatchObject({ white: 'Иванов', black: 'Petrov' });
});

test('a player without a name is the colour', () => {
  expect(playerNames({ white: '', black: '' }, en).players).toBe('White – Black');
  expect(playerNames({ white: '', black: 'Petrov' }, ru)).toMatchObject({ white: 'Белые' });
});
