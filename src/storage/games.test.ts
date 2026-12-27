import { expect, test } from 'vitest';
import type { StoredGame } from './db';
import { outcomeFor, savedAgain } from './games';

test('outcomeFor', () => {
  expect(outcomeFor('1-0', 'w')).toBe('won');
  expect(outcomeFor('1-0', 'b')).toBe('lost');
  expect(outcomeFor('0-1', 'b')).toBe('won');
  expect(outcomeFor('1/2-1/2', 'b')).toBe('draw');
  expect(outcomeFor('*', 'w')).toBe('unfinished');
});

test('savedAgain: a saved game keeps what is known, and learns whose it is', () => {
  const chosen: StoredGame = {
    ...{ id: 'chesscom:1', pgn: '1. e4', white: 'Anna', black: 'Boris', result: '0-1' },
    ...{ source: 'chesscom', createdAt: 9, meta: { learner: 'black' } },
  };
  expect(savedAgain(undefined, chosen)).toBe(chosen);
  const pasted: StoredGame = { ...chosen, createdAt: 1, meta: { reviewSide: 'both' } };
  expect(savedAgain(pasted, chosen)).toEqual({
    ...pasted,
    meta: { reviewSide: 'both', learner: 'black' },
  });
  // What is known already is not changed, and nothing is made up.
  const known: StoredGame = { ...pasted, meta: { learner: 'white' } };
  expect(savedAgain(known, chosen)).toBe(known);
  expect(savedAgain(pasted, { ...chosen, meta: undefined })).toBe(pasted);
});
