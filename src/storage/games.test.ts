import { expect, test } from 'vitest';
import { outcomeFor } from './games';

test('outcomeFor', () => {
  expect(outcomeFor('1-0', 'w')).toBe('won');
  expect(outcomeFor('1-0', 'b')).toBe('lost');
  expect(outcomeFor('0-1', 'b')).toBe('won');
  expect(outcomeFor('1/2-1/2', 'b')).toBe('draw');
  expect(outcomeFor('*', 'w')).toBe('unfinished');
});
